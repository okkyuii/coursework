import {firebaseConfig} from './firebase-config.js';
import {SCHEMA_VERSION, validateWorkspace, serializeWorkspace, decodeWorkspace,
  assertRevision, decideRemote, VersionConflict} from './workspace-sync-core.js';

/* A private, one-document-per-account sync adapter. No user data is retained
 * in localStorage while signed in. All Firebase SDK imports are skipped in
 * guest-only mode so even disconnected users can use the planner. */
const hub = window.SOWHub;
if (!hub) throw Error('SOW Hub adapter unavailable');
const $all = q => [...document.querySelectorAll(q)];
let auth, firestore, sdk, store, provider, user = null;
let mode='starting', phase='starting', label='Checking sign-in…', configured=false;
let generation=0, ref=null, baseline=null, pending=null, inFlight=null, deferred=null;
let stopListener=null, subscribeTimeout=null, writeTimer=null, authBusy=false, failure='';
let conflict=false, enabled=false;
const hasUnsaved = () => pending !== null || inFlight !== null;
const notify = (msg) => hub.notify?.(msg);
function show({mode: nextMode=mode, phase: nextPhase=phase, label: nextLabel=label}={}) {
  mode=nextMode; phase=nextPhase; label=nextLabel;
  const detail=Object.freeze({mode,phase,label,pending:hasUnsaved(),configured,
    busy:authBusy,canSignIn:enabled&&!user&&!authBusy&&mode==='guest',
    canSignOut:!!user&&!authBusy,canImportGuest:mode==='account'&&!hasUnsaved()&&!conflict,
    hasConflict:conflict,canRetry:!!user&&!authBusy&&!conflict&&phase==='error'});
  $all('[data-sow-auth]').forEach(el=>{
    el.textContent=user?'Sign out':'Continue with Google';
    el.disabled=user?!detail.canSignOut:!detail.canSignIn;
    el.setAttribute('aria-busy',String(authBusy||mode==='starting'));
    if(!configured&&!user) el.title='Google sign-in has not been connected';
    else el.removeAttribute('title');
  });
  $all('[data-sow-sync-status]').forEach(el=>{
    el.textContent=label; el.dataset.syncState=phase;
    if (!el.hasAttribute('aria-live')) el.setAttribute('aria-live','polite');
  });
  for(const [sel,visible] of [
    ['[data-sow-import-guest]',detail.canImportGuest],
    ['[data-sow-sync-retry]',detail.canRetry],
    ['[data-sow-sync-conflict]',detail.hasConflict],
    ['[data-sow-sync-keep]',detail.hasConflict]
  ]) $all(sel).forEach(el=>{el.hidden=!visible;el.disabled=!visible;});
  window.dispatchEvent(new CustomEvent('sow-sync-state',{detail}));
}
function localData() {
  try { return validateWorkspace(hub.loadGuest()); }
  catch {return validateWorkspace(hub.newWorkspace());}
}
function showGuest(reason='Guest mode · saved on this device') {
  hub.replaceData(localData());
  hub.setLocked?.(false);
  show({mode:'guest',phase:'local',label:reason});
}
function freshCloudWorkspace() {
  // Explicitly fresh; no guest/custom planner content imported automatically.
  return validateWorkspace(hub.newWorkspace());
}
function safeInitialCloud() {
  hub.setLocked?.(true);
  hub.replaceData(freshCloudWorkspace());
  show({mode:'account-loading',phase:'loading',label:'Opening your private workspace…'});
}
function clearSubscription() {
  stopListener?.(); stopListener=null;
  if(subscribeTimeout!==null) clearTimeout(subscribeTimeout); subscribeTimeout=null;
}
function clearSession() {
  generation++;
  clearSubscription();
  if(writeTimer!==null) clearTimeout(writeTimer);writeTimer=null;
  baseline=null;pending=null;inFlight=null;deferred=null;conflict=false;failure='';ref=null;
}
function authErrorMessage(error) {
  switch(error?.code) {
    case 'auth/popup-closed-by-user': return 'Google sign-in was cancelled.';
    case 'auth/popup-blocked': return 'Google sign-in popup was blocked. Allow popups and try again.';
    case 'auth/unauthorized-domain': return 'Google sign-in is not configured for this website.';
    case 'auth/network-request-failed': return 'Could not reach Google sign-in. Check your connection.';
    default: return 'Google sign-in could not complete. You can continue as a guest.';
  }
}
function cloudErrorMessage(error) {
  switch(error?.code) {
    case 'permission-denied': return 'Cloud access denied. Contact the site administrator.';
    case 'resource-exhausted': return 'Free cloud sync quota reached. Export a backup and retry later.';
    case 'unavailable': return 'Cloud unavailable. Your unsaved changes remain in this tab.';
    default: return 'Cloud sync failed. Export a backup or retry.';
  }
}
function makeRemote(snapshot) {
  return decodeWorkspace(snapshot.exists()?snapshot.data():null);
}
function applyRemote(remote) {
  baseline=remote;
  hub.replaceData(remote.revision?remote.data:freshCloudWorkspace());
  hub.setLocked?.(false);
  conflict=false;failure='';pending=null;
  show({mode:'account',phase:'saved',label:remote.revision?'Saved to your account':'Private workspace · ready'});
}
function markConflict(remote) {
  conflict=true; failure='';
  if (remote) deferred=remote;
  hub.setLocked?.(false);
  show({mode:'account',phase:'conflict',label:'Changed on another device · resolve sync conflict'});
}
function processRemote(remote) {
  if (conflict) { deferred=remote;return; }
  if (inFlight) {deferred=remote;return;}
  const decision=decideRemote(remote,baseline,pending);
  if(decision==='ignore') return;
  if(decision==='conflict') {markConflict(remote);return;}
  applyRemote(remote);
}
function subscribe(lease) {
  clearSubscription();
  if(!ref||!user||lease!==generation)return;
  subscribeTimeout=setTimeout(()=>{
    if(lease!==generation||mode!=='account-loading')return;
    failure='Cloud workspace could not be loaded. Try again or sign out.';
    show({phase:'error',label:failure});
  },12000);
  stopListener=store.onSnapshot(ref,{includeMetadataChanges:true},snapshot=>{
    if(lease!==generation||snapshot.metadata.fromCache||snapshot.metadata.hasPendingWrites)return;
    if(subscribeTimeout!==null)clearTimeout(subscribeTimeout);subscribeTimeout=null;
    try {processRemote(makeRemote(snapshot));}
    catch {
      failure='Workspace is invalid. No data was overwritten.';
      hub.setLocked?.(true);
      show({phase:'error',label:failure});
    }
  },error=>{
    if(lease!==generation)return;
    if(subscribeTimeout!==null)clearTimeout(subscribeTimeout);subscribeTimeout=null;
    failure=cloudErrorMessage(error);
    if(!baseline)hub.setLocked?.(true);
    show({phase:'error',label:failure});
  });
}
function changeUser(nextUser) {
  const previous=user;const unsaved=hasUnsaved();
  if((previous?.uid||null)!==(nextUser?.uid||null))hub.clearPrivateDrafts?.();
  clearSession(); user=nextUser||null; authBusy=false;
  if (!user) {
    showGuest();
    if (previous&&unsaved) notify('Unsaved cloud edits were not transferred to guest mode.');
    return;
  }
  // Lock and clear the previous visible workspace before reading another UID.
  safeInitialCloud();
  ref=store.doc(firestore,'users',user.uid,'workspace','current');
  subscribe(generation);
}
function scheduleWrite() {
  if(!user||mode!=='account'||conflict||!baseline||pending===null||inFlight)return;
  if(writeTimer!==null)clearTimeout(writeTimer);
  writeTimer=setTimeout(()=>{writeTimer=null;void flush();},350);
  show({phase:'saving',label:'Saving to your account…'});
}
async function flush() {
  if(writeTimer!==null)clearTimeout(writeTimer);writeTimer=null;
  if(!user||mode!=='account'||conflict||!baseline||pending===null||inFlight)return !hasUnsaved();
  const lease=generation, documentRef=ref, expected=baseline.revision, payload=pending;
  inFlight={payload,expected};failure='';
  show({phase:'saving',label:'Saving to your account…'});
  try {
    const revision=await store.runTransaction(firestore,async tx=>{
      if(lease!==generation)throw Error('Account changed');
      if(!user||ref!==documentRef)throw Error('Account changed');
      const snap=await tx.get(documentRef);
      const current=snap.exists()?snap.data():null;
      const next=assertRevision(current,expected);
      tx.set(documentRef,{schemaVersion:SCHEMA_VERSION,revision:next,payload,updatedAt:store.serverTimestamp()});
      return next;
    },{maxAttempts:2});
    if(lease!==generation)return false;
    baseline=decodeWorkspace({schemaVersion:SCHEMA_VERSION,revision,payload});
    inFlight=null;
    if(pending===payload)pending=null;
    const remote=deferred;deferred=null;
    if(remote&&remote.revision>=baseline.revision)processRemote(remote);
    if(conflict)return false;
    if(pending!==null)scheduleWrite();
    else if(!failure)show({phase:'saved',label:'Saved to your account'});
    return !hasUnsaved();
  } catch(error) {
    if(lease!==generation)return false;
    inFlight=null;
    if(error instanceof VersionConflict || error?.name==='VersionConflict') markConflict(deferred);
    else {
      failure=cloudErrorMessage(error);
      show({phase:'error',label:failure});
    }
    return false;
  }
}
function save(data) {
  let validated, payload;
  try {validated=validateWorkspace(data);payload=serializeWorkspace(validated);}
  catch(error) {notify('Could not save: '+error.message);return false;}
  if(mode==='guest') {
    try {hub.saveGuest(validated);show({phase:'local',label:'Saved on this device'});return true;}
    catch {show({phase:'error',label:'Browser storage unavailable · export a backup'});notify('Browser storage unavailable. Export your plan.');return false;}
  }
  if(mode!=='account'||!user||!baseline) {
    notify('Wait for your private workspace to load before editing.');
    return false;
  }
  if(payload===baseline.payload&&!inFlight&&!conflict) {
    pending=null;show({phase:'saved',label:'Saved to your account'});return true;
  }
  pending=payload;
  if(conflict){show({phase:'conflict',label:'Changed on another device · resolve sync conflict'});return true;}
  scheduleWrite();return true;
}
async function signIn() {
  if(!enabled||!auth||user||authBusy||mode!=='guest') return;
  authBusy=true;show({phase:'loading',label:'Continue in Google sign-in…'});
  try {
    // Must start directly inside the click gesture for Safari/iOS popups.
    await sdk.signInWithPopup(auth,provider);
  } catch(error) {
    authBusy=false;
    const msg=authErrorMessage(error);
    notify(msg);show({phase:'local',label:msg});
  }
}
async function signOut() {
  if(!user||authBusy)return;
  authBusy=true;show();
  try {
    if(hasUnsaved()&&!conflict&&!inFlight)await flush();
    if(hasUnsaved()&&!window.confirm('Cloud changes have not been saved. Stay signed in to export a backup or retry. Sign out and discard those unsaved changes?')) {
      authBusy=false;show();return;
    }
    // Stop accepting edits while auth changes; account data is never copied to guest.
    hub.setLocked?.(true);
    await sdk.signOut(auth);
    // auth observer clears private state and reloads guest storage.
  } catch {
    authBusy=false;hub.setLocked?.(mode!=='account');
    notify('Could not sign out. Please try again.');
    show();
  }
}
async function retry() {
  if(!user||authBusy||conflict)return;
  if(!baseline||mode==='account-loading'){safeInitialCloud();subscribe(generation);return;}
  failure='';
  // Restore listener if Firestore closed it after an error.
  subscribe(generation);
  if(pending!==null)await flush();
  else show({phase:'saved',label:'Checking your cloud workspace…'});
}
async function resolveConflict(keepLocal) {
  if(!conflict||!user||authBusy||!ref)return;
  const lease=generation;
  const message=keepLocal
    ?'Replace the latest cloud workspace with your current local edits? This overwrites changes from other devices.'
    :'Load the latest cloud workspace and discard your unsaved changes? Export a backup first if needed.';
  if(!window.confirm(message))return;
  authBusy=true;show();
  try {
    const snapshot=await store.getDocFromServer(ref);
    if(lease!==generation)return;
    const remote=makeRemote(snapshot);authBusy=false;conflict=false;deferred=null;failure='';
    if(keepLocal) {
      baseline=remote;pending=serializeWorkspace(hub.getData());
      scheduleWrite();
    } else applyRemote(remote);
  } catch(err) {
    if(lease!==generation)return;
    authBusy=false;conflict=true;show({phase:'conflict',label:'Could not resolve conflict. Check your connection.'});
  }
}
function importGuest() {
  if(!user||mode!=='account'||hasUnsaved()||conflict)return;
  let local;
  try {local=validateWorkspace(hub.loadGuest());}
  catch {notify('No valid guest workspace to import.');return;}
  if(!local.courses.length&&!local.items.length){notify('No guest data to import.');return;}
  if(!window.confirm('Copy the guest workspace from this browser to your signed-in account? This replaces your account’s current courses, assessments and checkboxes.'))return;
  hub.replaceData(local);save(local);
}
function bind() {
  $all('[data-sow-auth]').forEach(el=>el.addEventListener('click',()=>void(user?signOut():signIn())));
  $all('[data-sow-sync-retry]').forEach(el=>el.addEventListener('click',()=>void retry()));
  $all('[data-sow-sync-conflict]').forEach(el=>el.addEventListener('click',()=>void resolveConflict(false)));
  $all('[data-sow-sync-keep]').forEach(el=>el.addEventListener('click',()=>void resolveConflict(true)));
  $all('[data-sow-import-guest]').forEach(el=>el.addEventListener('click',importGuest));
  window.addEventListener('beforeunload',event=>{if(hasUnsaved()){event.preventDefault();event.returnValue='';}});
  window.addEventListener('online',()=>{if(user&&phase==='error'&&!conflict)void retry();});
}
window.SOWSync=Object.freeze({
  save, validate:validateWorkspace, retry, signIn, signOut, importGuest,
  get mode(){return mode;},get pending(){return hasUnsaved();},get configured(){return configured;}
});
bind();
configured=!!(firebaseConfig&&typeof firebaseConfig.apiKey==='string'&&firebaseConfig.apiKey&&
 typeof firebaseConfig.projectId==='string'&&firebaseConfig.projectId&&
 typeof firebaseConfig.authDomain==='string'&&firebaseConfig.authDomain&&
 typeof firebaseConfig.appId==='string'&&firebaseConfig.appId);
if(!configured) {
  showGuest('Guest mode · Cloud sign-in not connected');
} else {
  hub.setLocked?.(true);
  show();
  try {
    const base='https://www.gstatic.com/firebasejs/13.5.1/';
    const [appSdk,authSdk,storeSdk]=await Promise.all([
      import(base+'firebase-app.js'),import(base+'firebase-auth.js'),import(base+'firebase-firestore.js')
    ]);
    sdk=authSdk;store=storeSdk;
    const app=appSdk.initializeApp(firebaseConfig);
    auth=authSdk.getAuth(app);
    // Session persistence: stays signed in across reloads in one tab; account
    // data is never reused by a later visitor after the tab closes or sign-out.
    await authSdk.setPersistence(auth,authSdk.browserSessionPersistence);
    firestore=storeSdk.initializeFirestore(app,{localCache:storeSdk.memoryLocalCache()});
    provider=new authSdk.GoogleAuthProvider();
    provider.setCustomParameters({prompt:'select_account'});
    enabled=true;
    authSdk.onAuthStateChanged(auth,changeUser,()=>{
      enabled=false;if(user)hub.clearPrivateDrafts?.();clearSession();user=null;
      showGuest('Guest mode · Google sign-in unavailable');
    });
  } catch {
    enabled=false;if(user)hub.clearPrivateDrafts?.();clearSession();user=null;
    showGuest('Guest mode · Google sign-in unavailable');
  }
}

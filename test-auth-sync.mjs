/* Local deterministic state-machine tests. The Firebase SDK/service is mocked;
 * these exercise the shipped adapter, not deployed Firestore security rules. */
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('./auth-sync.js',import.meta.url),'utf8');
const coreText=await readFile(new URL('./workspace-sync-core.js',import.meta.url),'utf8');
const uri=code=>'data:text/javascript;base64,'+Buffer.from(code).toString('base64');
const coreUri=uri(coreText);
const core=await import(coreUri);
const clone=structuredClone;
const blank=()=>({courses:[],items:[]});
const plan=(completed=false,title='Study')=>({
  semester:{name:'Sample',start:'2026-12-01',end:'2027-03-01'},
  courses:[{code:'DEMO',name:'Demo',lecturer:'',accent:'indigo',status:'active'}],
  items:[{id:'task',course:'DEMO',title,week:'Week 2',date:'2026-12-08',displayDate:'2026-12-08',
    category:'Assignment',weightage:'',notes:'',completed}]
});
assert.deepEqual(core.validateWorkspace(plan(true)),plan(true));
assert.throws(()=>core.validateWorkspace({...plan(),semester:{name:'Bad',start:'2026-01-01',end:'2028-01-01'}}),/semester range/);
assert.throws(()=>core.validateWorkspace({...plan(),items:[{...plan().items[0],completed:'true'}]}),/checkbox/);
assert.throws(()=>core.validateWorkspace({...plan(),items:[{...plan().items[0],course:'MISSING'}]}),/Unknown course/);
assert.throws(()=>core.validateWorkspace({...plan(),items:[...plan().items,...plan().items]}),/Duplicate assessment/);
assert.throws(()=>core.validateWorkspace({...plan(),items:[{...plan().items[0],date:'2026-02-31'}]}),/date/);
const encoded=core.serializeWorkspace(plan(true));
const record={schemaVersion:1,revision:1,payload:encoded,updatedAt:Date.now()};
assert.deepEqual(core.decodeWorkspace(record).data,plan(true));
assert.throws(()=>core.assertRevision(record,0),core.VersionConflict);
assert.equal(core.assertRevision(record,1),2);
assert.equal(core.decideRemote(core.decodeWorkspace(record),core.decodeWorkspace(null),core.serializeWorkspace(plan(false))),'conflict');

const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function until(test,label,limit=2500) {
  const end=Date.now()+limit;
  while(!test()) {if(Date.now()>end)throw Error('Timed out: '+label);await sleep(10);}
}
const server=new Map(), watchers=new Map();
function snap(path){const v=server.get(path);return {exists:()=>v!==undefined,data:()=>clone(v),metadata:{fromCache:false,hasPendingWrites:false}};}
function broadcast(path){for(const fn of watchers.get(path)||[])queueMicrotask(()=>fn(snap(path)));}
function syntheticRemote(uid,p) {
  const path='users/'+uid+'/workspace/current';
  const previous=server.get(path);
  server.set(path,{schemaVersion:1,revision:(previous?.revision||0)+1,payload:core.serializeWorkspace(p),updatedAt:Date.now()});
  broadcast(path);
}
globalThis.__sowTestTabs=new Map();
class Control {
  constructor(){this.attrs=new Map();this.dataset={};this.textContent='';this.hidden=false;this.disabled=false;this.handlers=[];}
  setAttribute(k,v){this.attrs.set(k,v);}removeAttribute(k){this.attrs.delete(k);}hasAttribute(k){return this.attrs.has(k);}
  addEventListener(type,fn){if(type==='click')this.handlers.push(fn);}
  click(){for(const fn of this.handlers)fn();}
}
async function browser(name,uid,guestData,configured=true) {
  const controls=new Map(), events=new Map(), notes=[];
  let visible=clone(guestData), guest=clone(guestData), locked=false, stateInfo;
  const auth={currentUser:null,onChange:null};
  const fake={
    app:{initializeApp:()=>({})},
    auth:{
      getAuth:()=>auth, setPersistence:async()=>{}, browserSessionPersistence:{},
      GoogleAuthProvider:class {setCustomParameters(){}},
      onAuthStateChanged:(a,callback)=>{a.onChange=callback;queueMicrotask(()=>callback(a.currentUser));},
      signInWithPopup:async a=>{a.currentUser={uid};a.onChange(a.currentUser);},
      signOut:async a=>{a.currentUser=null;a.onChange(null);}
    },
    store:{
      initializeFirestore:()=>({}),memoryLocalCache:()=>({}),
      doc:(_, ...parts)=>parts.join('/'),
      onSnapshot:(path,opts,callback)=>{const list=watchers.get(path)||new Set();list.add(callback);watchers.set(path,list);queueMicrotask(()=>callback(snap(path)));return ()=>list.delete(callback);},
      serverTimestamp:()=>Date.now(),getDocFromServer:async path=>snap(path),
      runTransaction:async(db,fn)=>{
        let write;
        const result=await fn({get:async path=>snap(path),set:(path,value)=>{write={path,value};}});
        assert.equal(write.path,'users/'+auth.currentUser.uid+'/workspace/current');
        const old=server.get(write.path);
        assert.equal(write.value.revision,(old?.revision||0)+1);
        server.set(write.path,clone(write.value));broadcast(write.path);
        return result;
      }
    }
  };
  const win={
    SOWHub:{getData:()=>clone(visible), replaceData:v=>{visible=clone(v);}, loadGuest:()=>clone(guest),
      saveGuest:v=>{guest=clone(v);}, newWorkspace:blank, setLocked:v=>{locked=v;},notify:msg=>notes.push(msg)},
    addEventListener:(type,fn)=>{events.set(type,fn);},
    dispatchEvent:e=>{if(e.type==='sow-sync-state')stateInfo=e.detail;},
    confirm:()=>true
  };
  const doc={querySelectorAll:sel=>{if(!controls.has(sel))controls.set(sel,new Control());return [controls.get(sel)];}};
  globalThis.__sowTestTabs.set(name,{win,doc,fake});
  const prelude='const {win:window,doc:document,fake}=globalThis.__sowTestTabs.get('+JSON.stringify(name)+');\nclass CustomEvent {constructor(type,init){this.type=type;this.detail=init.detail}}\n';
  const injected=prelude+source
    .replace("import {firebaseConfig} from './firebase-config.js';",'const firebaseConfig='+JSON.stringify(configured?{apiKey:'test',projectId:'test',authDomain:'test.invalid',appId:'app'}:null)+';')
    .replace("'./workspace-sync-core.js'",JSON.stringify(coreUri))
    .replace("import(base+'firebase-app.js')","Promise.resolve(fake.app)")
    .replace("import(base+'firebase-auth.js')","Promise.resolve(fake.auth)")
    .replace("import(base+'firebase-firestore.js')","Promise.resolve(fake.store)");
  await import(uri(injected));
  await until(()=>win.SOWSync.mode==='guest','guest initialization');
  return {window:win, get visible(){return clone(visible)}, get guest(){return clone(guest)},
    get state(){return stateInfo},get locked(){return locked},get notes(){return notes},
    setWorkspace:p=>{visible=clone(p);return win.SOWSync.save(p);},
    click:sel=>controls.get(sel).click()};
}

const a=await browser('A tab 1','uidA',plan(true,'Guest A'));
assert.deepEqual(a.visible,plan(true,'Guest A'));
await a.window.SOWSync.signIn();
await until(()=>a.window.SOWSync.mode==='account','A loads private workspace');
assert.deepEqual(a.visible,blank(),'account must not inherit local guest workspace');
assert.equal(server.size,0,'no writes before explicit user edits');
const a2=await browser('A tab 2','uidA',blank());
await a2.window.SOWSync.signIn();
await until(()=>a2.window.SOWSync.mode==='account','A second device ready');
assert.equal(a.setWorkspace(plan(false)),true);
await until(()=>a.state.phase==='saved'&&a2.visible.items.length===1,'first cross-device save');
assert.equal(a2.visible.items[0].completed,false);
assert.equal(a.setWorkspace(plan(true)),true);
await until(()=>a.state.phase==='saved'&&a2.visible.items[0]?.completed===true,'checkbox synchronized to second device');
assert.equal(server.get('users/uidA/workspace/current').revision,2);
const b=await browser('B tab','uidB',blank());
await b.window.SOWSync.signIn();
await until(()=>b.window.SOWSync.mode==='account','B loads private workspace');
assert.deepEqual(b.visible,blank(),'B never gets A workspace');

a.setWorkspace(plan(false,'Local conflict'));
syntheticRemote('uidA',plan(true,'Remote conflict'));
await until(()=>a.state.hasConflict,'concurrent write conflict');
assert.equal(a.visible.items[0].title,'Local conflict','unsaved local edits preserved');
assert.equal(a.state.phase,'conflict');
a.click('[data-sow-sync-conflict]');
await until(()=>!a.state.hasConflict&&a.visible.items[0]?.title==='Remote conflict','explicit cloud reload');

a.setWorkspace(plan(false,'Keep local'));
syntheticRemote('uidA',plan(true,'Other device'));
await until(()=>a.state.hasConflict,'second conflicting write');
a.click('[data-sow-sync-keep]');
await until(()=>!a.state.hasConflict&&a.state.phase==='saved'&&a2.visible.items[0]?.title==='Keep local','explicit keep local');
assert.equal(core.decodeWorkspace(server.get('users/uidA/workspace/current')).data.items[0].title,'Keep local');

await a.window.SOWSync.signOut();
assert.equal(a.window.SOWSync.mode,'guest');
assert.deepEqual(a.visible,plan(true,'Guest A'),'sign-out restores guest data only');
assert.deepEqual(a.guest,plan(true,'Guest A'),'signed-in edits never entered guest storage');
assert.deepEqual(b.visible,blank(),'B remains isolated');
await a.window.SOWSync.signIn();
await until(()=>a.window.SOWSync.mode==='account','A signs back in');
assert.equal(a.visible.items[0].title,'Keep local');
a.window.SOWSync.importGuest();
await until(()=>a.state.phase==='saved'&&a2.visible.items[0]?.title==='Guest A','explicit guest import');
assert.equal(core.decodeWorkspace(server.get('users/uidA/workspace/current')).data.items[0].completed,true);
const noCloud=await browser('Guest only','uidC',plan(false),false);
assert.equal(noCloud.state.configured,false,'unconfigured build stays honestly guest only');
assert.equal(noCloud.state.canSignIn,false);
assert.equal(noCloud.setWorkspace(plan(true)),true);
assert.equal(noCloud.guest.items[0].completed,true);
const rules=await readFile(new URL('./firestore.rules',import.meta.url),'utf8');
assert.match(rules,/request\.auth\.uid == uid/);
assert.match(rules,/sign_in_provider == 'google\.com'/);
assert.match(rules,/allow get: if owner\(uid\)/);
assert.match(rules,/allow delete, list: if false/);
assert.match(rules,/request\.resource\.data\.revision == resource\.data\.revision \+ 1/);
assert.match(rules,/allow read, write: if false/);
console.log('PASS: schema, rule guard static checks, guest mode, isolated accounts, cross-device checkbox sync, conflict handling, sign-out, explicit import, and unconfigured guest mode');

# SOW Hub · Google sign-in and per-account sync

This static client uses Firebase Authentication and Cloud Firestore on a **dedicated separate Firebase project**, not RoomRoster. It is guest-only until a Firebase Web App configuration is provided.

## One-time configuration (no billing required)

1. In Firebase Console, create a new project for SOW Hub on the Spark (no-cost) plan. Do not link a payment method, add billing, or enable paid products. Do not enable Analytics merely to get authentication.
2. Register a **Web App** named SOW Hub. Copy only the public modular Firebase config into `firebase-config.js`, replacing `null`:
   ```js
   export const firebaseConfig = {
     apiKey: "...", authDomain: "YOUR-PROJECT.firebaseapp.com",
     projectId: "YOUR-PROJECT", appId: "..."
   };
   ```
   Firebase's web API key identifies the project; it is not an Admin SDK secret. Never include credentials from a service account, OAuth client secret, signing key, or private token in this repository.
3. Authentication → Sign-in method → enable Google. Choose the project's appropriate owner/support email and a public project display name. Keep other providers disabled unless intentionally needed.
4. Authentication → Settings → Authorized domains → add the exact public site domain (for example `sow-hub.pages.dev` only if that is the domain actually allocated). Do not add unrelated domains. Google sign-in uses a popup with account selection to avoid unsupported cross-site redirect storage dependencies on Safari/iOS; if popups are blocked, the app provides an honest error and retains guest mode.
5. Firestore Database → create a Standard edition database in the intended region (region is not freely moveable later). Choose **production/locked mode**, then publish the exact supplied `firestore.rules` before testing the app. Deploy the supplied index exemption if using the Firebase CLI, or recreate it in the Firestore indexes console (workspace.payload indexing is unnecessary). If using CLI, select the dedicated project explicitly—never use the default RoomRoster project.
6. Deploy only the static frontend (`index.html`, local styles/scripts/assets, `auth-sync.js`, `workspace-sync-core.js`, `firebase-config.js`) to the separate public host. No private account data, Firebase admin credentials, build service logs or backups should be published.

## Data boundaries

- Guest: stays local to the browser under the new guest-only storage key. Existing old-domain backups must be exported manually and imported explicitly after signing in. Creating a new account **does not** automatically import a guest or the owner's old schedule.
- Google account: one privately scoped Firestore document, `users/{uid}/workspace/current`. Course lists, semester settings and assessment completion are included. The app does not separately store display names, email addresses or ID tokens in Firestore.
- The Firebase Auth service manages Google's account credentials. The Firebase project administrator can access cloud data via the project console; this is access-controlled cloud sync, not end-to-end encryption.
- The browser uses in-memory Firestore caching and session Firebase Auth persistence. Sign out clears the loaded private workspace before showing guest data. Do not copy account edits to shared localStorage.
- Writes carry a monotonically increasing revision. Concurrent edits from another device never silently overwrite an unconfirmed local change. The user can export, reload the cloud copy, or explicitly replace the cloud copy. Unsaved/offline changes stay in the open tab; export a backup before closing if they cannot sync.
- Snapshot listeners monitor only the signed-in user's private document. A signed-out visitor and a different signed-in UID cannot get or write the document. Collection listing and deletes are denied. Resetting a workspace explicitly to an empty plan writes an empty revision.

## Free-tier boundaries

Firebase Spark includes an eligible Firestore database with a finite free quota (see [Firestore usage and limits](https://firebase.google.com/docs/firestore/quotas)). The design keeps traffic small using a single workspace document per UID, direct reads, debounced writes, and no background polling. It is intentionally not a billing-enabled service: at quota exhaustion, cloud sync may stop or fail until quota becomes available. Users can still export their workspace; do not promise unlimited usage. See [Firebase pricing](https://firebase.google.com/pricing).

## Verification before declaring login live

Run local adapter tests:
```sh
node test-auth-sync.mjs
```

These exercise the actual adapter with mocked Firebase service and rule text guards; they are **not** a live OAuth/rules test. Verify configured source loads over HTTPS, sign-in works with a real permitted test account, a checkbox is saved and persists on a second browser session with the same account, a separate synthetic/test account neither reads nor edits the first account's workspace, signed-out requests are denied, and signing out restores only guest data. Avoid using real private course/assessment data for unauthorized access tests. If no second account or actual OAuth login is supplied, report what remains unverified rather than claim it works.

Official references: [Firebase Web setup](https://firebase.google.com/docs/web/setup), [Google sign-in](https://firebase.google.com/docs/auth/web/google-signin), [Firestore rules conditions](https://firebase.google.com/docs/firestore/security/rules-conditions), and [redirect alternatives for browsers with third-party storage restrictions](https://firebase.google.com/docs/auth/web/redirect-best-practices).

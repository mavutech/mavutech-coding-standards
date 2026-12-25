# Firebase Standards
# Mavutech Engineering — docs/standards/firebase.md

---

## Auth

- Firebase Auth token verification always done server-side via `firebase-admin`
- Client never trusts its own auth state for sensitive operations -- always verify via backend
- Use the supported identity SDK to manage tokens; do not copy them into app state, logs or custom storage. Document SDK persistence and shared-device behavior. App-owned secrets needing local persistence use platform secure storage.
- Use public SDK token APIs and automatic refresh; never inspect internal token-manager fields. Forced refresh is only for a documented bounded recovery/claims-change case, not every request.

---

## Firestore

### Collection Naming
- Collections: camelCase plural (`users`, `paymentTransactions`, `auditLogs`)
- Document IDs: use Firebase auto-generated IDs unless a natural key exists

### Query Rules
- Always limit queries -- never fetch an unbounded collection
- Always use `.orderBy()` before `.startAfter()` for pagination
- Prefer server-side filtering over client-side filtering

```ts
// Good — server filters and limits
const snapshot = await db
  .collection('paymentTransactions')
  .where('userId', '==', userId)
  .where('status', '==', 'completed')
  .orderBy('createdAt', 'desc')
  .limit(20)
  .get();

// Bad — unbounded fetch with client-side filter
const snapshot = await db.collection('paymentTransactions').get();
const filtered = snapshot.docs.filter(doc => doc.data().userId === userId);
```

### Document Reads
- Always check `.exists` before accessing document data
- Always type the return value -- never use raw `doc.data()` without casting

```ts
/**
 * Fetches a user document from Firestore.
 *
 * @param {string} userId - Firestore document ID
 * @returns {Promise<User>} Typed user data
 * @throws {{ code: string, message: string, status: number }} When not found
 */
const getUser = async (userId: string): Promise<User> => {
  const doc = await db.collection('users').doc(userId).get();

  if (!doc.exists) {
    throw { code: 'USER_NOT_FOUND', message: 'User not found.', status: 404 };
  }

  return { id: doc.id, ...doc.data() } as User;
};
```

### Writes

Apply the chosen [write-ownership pattern](firebase-data-access.md). The following Admin SDK examples are server-side illustrations, not client-write permission or a complete financial-ledger implementation.
- Always use `serverTimestamp()` for `createdAt` and `updatedAt` fields -- never `new Date()`
- Use transactions when a write depends on a read
- Use batch writes when writing to multiple documents atomically

```ts
// Timestamps
await db.collection('users').doc(userId).set({
  ...userData,
  createdAt: FieldValue.serverTimestamp(),
  updatedAt: FieldValue.serverTimestamp(),
});

// Transaction example
await db.runTransaction(async (transaction) => {
  const userRef = db.collection('users').doc(userId);
  const userDoc = await transaction.get(userRef);

  if (!userDoc.exists) {
    throw { code: 'USER_NOT_FOUND', message: 'User not found.', status: 404 };
  }

  transaction.update(userRef, {
    balance: userDoc.data()!.balance - amount,
    updatedAt: FieldValue.serverTimestamp(),
  });
});
```

---

## Cloud Functions

### Structure
```
functions/
  src/
    triggers/       # Firestore, Auth, Pub/Sub triggers
    callable/       # HTTPS callable functions
    scheduled/      # Cron jobs
    utils/          # Shared utilities
```

### Rules
- Every function has JSDoc
- Every callable function validates input before processing
- Every function has structured error handling -- never let unhandled errors surface raw
- Set memory and timeout explicitly -- never rely on defaults for production functions

```ts
/**
 * Triggered on new user creation. Sets up default profile document.
 *
 * @param {UserRecord} user - Firebase Auth user record
 * @returns {Promise<void>}
 */
export const onUserCreated = functions
  .runWith({ memory: '256MB', timeoutSeconds: 60 })
  .auth.user()
  .onCreate(async (user) => {
    try {
      await db.collection('users').doc(user.uid).set({
        email: user.email,
        displayName: user.displayName ?? null,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
    } catch (error) {
      console.error('onUserCreated failed:', { userId: user.uid, error });
      throw error;
    }
  });
```

---

## Firebase Analytics

- Import `logEvent` from `firebase/analytics`
- All event names: snake_case
- All events go through a centralized analytics utility -- never call `logEvent` directly in a component

```ts
// src/utils/analytics.ts
import { getAnalytics, logEvent } from 'firebase/analytics';

/**
 * Logs a Firebase Analytics event with optional parameters.
 *
 * @param {string} eventName - Snake case event name
 * @param {Record<string, unknown>} [params] - Optional event parameters
 * @example
 * trackEvent('settings_notifications_toggled', { enabled: true });
 */
export const trackEvent = (eventName: string, params?: Record<string, unknown>): void => {
  const analytics = getAnalytics();
  logEvent(analytics, eventName, params);
};
```

---

## Security Rules

- Every collection must have explicit read/write rules -- no wildcards in production
- Authenticated routes always check `request.auth != null`
- User data always scoped to `request.auth.uid == userId`
- Never deploy with `allow read, write: if true`

---

## Environment Config

- All Firebase config values come from environment variables -- never hardcoded
- Use separate Firebase projects for development, staging, and production
- Never commit `.env` files -- use `.env.example` with placeholder values

---

## Security (Hardened)

### Admin SDK
- Firebase Admin SDK used server-side only — never initialize in client-side code
- Prefer managed workload identity; inject any necessary server secrets through approved secret management, never source or client configuration
- Service account keys rotated regularly and never committed to version control

### Client SDK
- Firebase client config (apiKey, projectId, etc.) is safe to expose in client code — it is not a secret
- Direct client access requires Firebase Auth, restrictive Security Rules and App Check where selected; server SDK access requires independent backend authorization and IAM.
- Always use separate Firebase projects for dev, staging, and production

### Firestore Security Rules — Mandatory Checklist
Before every production deployment, verify:
- [ ] No `allow read, write: if true` anywhere
- [ ] Every collection has explicit rules
- [ ] All user-scoped data checks `request.auth.uid == userId`
- [ ] Privileged records enforce scoped roles and current tenant/workspace membership; a global admin claim alone is insufficient
- [ ] Automated rules tests cover permitted and denied cases in the emulator; console simulation alone is insufficient release evidence

### Cloud Functions Security
- Callable functions verify auth via `context.auth` before processing
- HTTP functions use the `authenticate` middleware
- Never trust data from `request.body` without validation
- App Check provides app attestation, not rate limiting. Apply separate abuse controls and enforce user/resource authorization on protected callable and HTTP functions.

```ts
// Callable function auth check — always first
export const sensitiveCallable = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Authentication required.');
  }
  // validate data before using it
});
```

### Data Minimization
- Store only what you need — never store data you do not have a clear purpose for
- PII fields (email, phone, name) stored only in user-scoped documents
- Authoritative audit logs are server-written; clients must not forge or alter them. Keep raw security audit collections server-only; expose a separately authorized, redacted activity view if the product requires it.

## App Check and data-path policy

Before implementation, select a [Firebase data-access pattern](firebase-data-access.md). API-owned writes require direct client writes to be denied; SDK sign-in is a separate identity operation. For rules-controlled writes, explicitly limit fields, ownership and transitions. A global admin claim does not grant access across customer workspaces.

Evaluate App Check at architecture time for each supported platform/service; document exclusions with rationale and compensating controls. For a project requiring it, initialize before protected SDK/API use and verify legitimate clients before enforcing on protected services. Use supported providers, intended projects and approved app registrations. Debug tokens stay in controlled development/test environments, never source, logs or production bypasses. Mobile native attestation needs a compatible native build; Expo Go is not proof of native integration.

For Express/onRequest endpoints, explicitly verify X-Firebase-AppCheck with the supported Admin SDK plus the user's Firebase ID token on protected user routes. Callable enforcement options do not automatically protect an ordinary HTTP handler. Server callbacks use their own verified service/provider identity. App Check is neither rate limiting nor user authorization, and does not guarantee elimination of abuse or token replay. Separately define abuse limits and replay protection for sensitive operations.

Firestore/Storage direct access needs service enforcement and Security Rules; API controls do not cover it. Privileged server SDKs require independent authorization because client rules do not apply. Prefer managed workload identity over downloaded service-account keys. Include invalid-app, wrong-user, wrong-workspace, forbidden direct-write and allowed-operation checks before protected release.

Sources: [App Check](https://firebase.google.com/docs/app-check), [custom API verification](https://firebase.google.com/docs/app-check/custom-resource-backend), [Expo Firebase integration](https://docs.expo.dev/guides/using-firebase/) and [React Native Firebase App Check](https://rnfirebase.io/app-check/usage).

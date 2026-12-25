# Firebase data-access patterns

Select and record the project's pattern before implementing protected data. Apply [Security](security.md), [Firebase](firebase.md), [Axios](axios.md) and [Node API](node-api.md). This guide does not mandate Firebase, Axios, a particular function count or one deployment model for every product.

## Choose the write owner

| Pattern | Reads | Writes | Required boundary |
| --- | --- | --- | --- |
| A: API-owned writes, real-time reads | Authorized client SDK listeners/read queries | Client commands through the protected API; server writes | Deny direct client writes; enforce read rules and independent backend authorization |
| B: Rules-controlled client writes | Authorized client SDK reads/listeners | Explicitly approved client operations | Rules enforce identity, record/tenant scope, allowed fields and state transitions; privileged operations remain server-owned |
| C: Backend-only access | Protected API or authorized server stream | Protected API | Deny direct client database access; backend owns all authorization |

Prefer A for sensitive shared-workspace workflows requiring centralized business controls. B is appropriate only when rules can fully enforce the intended operation. Record any per-resource mix, owner and test evidence; never leave the write path implicit. Offline client writes are not supported by A; any local draft queue must later submit through the API and handle changed permissions and conflicts.

## Pattern A contract

Application creates, updates and deletes use centralized client services. For Axios consumers, attach SDK-managed Firebase identity and App Check tokens only to approved API destinations. The server verifies tokens, current membership, record/action permissions, input and business state before an Admin SDK write. Direct Firestore client writes are denied even for signed-in administrators. Authentication's SDK lifecycle remains separate from application-record changes.

Reads use managed Firestore listeners such as onSnapshot, not a custom WebSocket protocol. Queries are scoped and bounded, and subscriptions are detached on logout, workspace change and when no longer needed. Define cache persistence, stale/offline indicators and revocation behavior. Do not represent cached results or an optimistic screen update as settled money or current authority.

The read path bypasses API middleware. Apply Firestore App Check enforcement where supported and explicit read rules. Rules do not filter results or hide individual fields in an allowed document. Separate restricted fields/records or publish safe server-derived read records. Server SDKs bypass client rules and require their own scoped credentials and authorization. See [rule conditions](https://firebase.google.com/docs/firestore/security/rules-conditions) and [listeners](https://firebase.google.com/docs/firestore/query-data/listen).

Define file upload/download transport separately: API authorization, storage access rules, scanning/quarantine and authoritative metadata ownership. Provider webhooks and jobs require trusted server identities, event validation and duplicate protection; they do not impersonate end-user app attestation. Protected report/provider reads may use a documented API rather than exposing server-only collections.

## Required evidence

- Permitted reads/writes succeed; wrong-user and cross-tenant requests fail through both database and API paths.
- Direct client writes fail under A, including updates to memberships and preferences.
- App Check and identity failures are rejected on protected paths; valid app attestation alone grants no user permissions.
- Listener updates expose only authorized records. Workspace switches and access revocation have verified behavior; previously downloaded data cannot be recalled.
- Duplicate submissions, concurrent changes and retries preserve the operation's business invariants. External side effects never execute inside a retryable Firestore transaction callback.

Record project-specific collections, rules, exceptions and enforcement evidence in its PCF/tickets. A generic rules example is not a ready-to-deploy policy.

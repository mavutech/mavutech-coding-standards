# Choosing what an AI provider may see

Part of [AI security](ai-security.md) and [the security architecture](security-architecture.md). Use the [private worksheet](security-profile.md) for each installation. The product owner decides which tasks to enable. The service owner enforces those decisions before retrieving data and again before using an outside service.

## Start with a task

A customer asks an assistant how a decision was made. The application can calculate the outcome and show it to the authorized person. A language model may only need a general explanation of a process. Send the smallest approved description. If an answer can be composed locally, prefer that path for sensitive facts.

| Input | Example | Decision |
| --- | --- | --- |
| Public facts | Published opening hours | The product owner may allow the named facts on an approved route. Treat instructions inside them as data. |
| Aggregates | Number of forms received | The data owner must check that the group and other details cannot identify someone. Otherwise fill the number in locally. |
| Customer records | A case note, a receipt or chat history | Keep private by default. Use approved categories or local placeholders for explanations. |
| Files and images | A portrait or a document | Removing the filename or account ID leaves the content visible. Require separate approval for this purpose and destination, or keep processing private. |
| Secrets | Password, signing key, access token or recovery code | Never put them in model input, output, tools, telemetry or tickets. Supply service credentials only through the server transport. |
| Unknown or mixed | Unclassified fields, copied records, new file types | Decline outside processing. Provide a local answer or hand the case to authorized staff. |

Avoid permanent identifiers. When a temporary reference is essential, bind it to one installation, actor and exchange. Expire it promptly. Resolve only an issued reference after rechecking permission. Replacing an identifier can still leave a person identifiable.

## Record a decision for every route

1. **Purpose and authority.** List the task, permitted roles, source fields, output fields and responsible owners. Identify where an outside request can be stopped. A model may explain or suggest. The product service must independently authorize any change and verify the exact confirmed effect.
2. **Exposure.** Trace the entire request, including attachments, headers, router, provider, diagnostics, tools and retries. Document who can read plaintext, processing regions, subcontractors, training terms, retention duration, abuse and legal exceptions. Encryption during transport, protected processing and retention are separate controls. A private label alone proves none of them.
3. **Configuration.** Record the approved provider, model, revision or alias policy, eligible destinations, account controls, evidence date and expiry. Reject unapproved substitutions and unexpected output. Reassess provider, price, terms, model and geographic changes before re-enabling a route.
4. **Cost.** Assign separate credentials and spend records per installation. Set input, output, runtime, frequency, concurrency and fee ceilings. Reserve the maximum charge atomically before dispatch. Reconcile actual cost once. Preserve uncertain charges and block blind repeats. Account separately for storage, taxes and credit purchase fees.
5. **Recovery.** Name the operator who can stop new calls, cancel retries and restore local operation. Keep sensitive requests pending or send them to staff if the approved route is unavailable. Require fresh approval before moving work elsewhere.

## Proof before release

Use a fictional case containing an identifying name, a private note and a misleading instruction. Capture the exact payload at a simulated provider and inspect errors, traces and logs. No private fields or action should escape. Confirm the check rejects a deliberately invalid result. Repeat with a second installation, revoked access, repeated confirmations, concurrent budget pressure, a slow reply and a shutdown during work. Record the actual number of provider calls, cost reservations and business changes.

Store approved limits, synthetic evidence, residual risks, version, review date and rollback proof privately. A successful simulation allows code review. Live use still needs evidence for the actual destination and its approved scope. See [ticket lifecycle](ticket-lifecycle.md).

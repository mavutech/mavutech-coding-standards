# Reusable security acceptance checks

Use this offline outcome checker with the [security architecture standard](../docs/standards/security-architecture.md). It compares decisions and measured protected effects against 32 expected outcomes in six groups. It uses Node.js 22 built-ins. It has no network client and needs no credentials.

**What a green result means** · The supplied observations matched the selected expectations. The checker cannot tell whether the observations came from a real test. Retain the test, environment, source revision, run evidence and approvals separately. The example file is fictional and cannot certify a product.

## Try the checker

From the standards checkout, run the self-tests and then check the sample.

```sh
node --test security-checks/verify.test.mjs
node security-checks/verify.mjs security-checks/example.json
```

## Collect real evidence in an isolated test

1. Start with the [adoption worksheet](../docs/standards/security-profile.md). Pick the protected boundary, approved mode and expected effects before testing. Decide the applicable groups in reviewed project configuration. Every excluded group needs a documented reason and separate evidence or exception.
2. Use the actual application or service checks with synthetic actors and isolated data. Stub only approved external calls. Run each scenario from a known state. Capture the actual result independently of the expected answer. Include the complete sequence for retries and races.
3. Emit the [example format](example.json) from the test. Set schema to 1 and use short non-sensitive labels for profile and revision. For every selected key, record the decision and a numeric count of protected effects. Never put tokens, request bodies, customer details or personal identifiers in this report.
4. Run the checker with the reviewed group list, for example `node security-checks/verify.mjs results.json proof,permissions`. Omit the last argument to require all groups. Missing results, unknown cases, repeated selections, invalid labels, unexpected effects and unsafe decisions fail the check.
5. In the consuming project's test workflow, pin the standards revision, generate a new report after successful boundary tests and run the checker before release. Fail the job on a missing report, a test failure or a nonzero checker exit. Compare profile and revision with that job's trusted inputs. Do not let the submitted report choose scope. Keep results private. The repository itself installs no checks into other projects.

## Test definitions

Each case targets one protected operation. **Effects** counts completed protected reads, accepted changes or calls of a recording handler at the boundary under test. Do not count security logs, refusal metrics or the error response itself. For rejected duplicate or replay tests, count from before the original successful write. Record one effect in total. A test of handler calls does not by itself demonstrate money movement or data persistence.

| Group and controls | Required exercises |
|---|---|
| identity · SA-03 | Compare a valid session with missing, expired and revoked sessions. Simulate an unavailable verifier. The protected operation runs only for the valid session. |
| proof · SA-02 | On a route requiring app proof, try the approved app, another app, missing, expired and invalid evidence and verifier failure. Only approved proof advances. Run observation-mode checks separately to prove recommendations carry no new penalties. |
| permissions · SA-04 and SA-08 | Compare an assigned actor with wrong role, record owner, tenant, restricted account and forbidden field update. Run at the API and applicable data-rule boundaries. |
| limits · SA-06 | Try the final permitted request, one over budget, a fresh request after cooldown and an unrelated actor on the same network. Count effects of each measured request after setup. |
| writes · SA-05 and SA-07 | Compare a valid change, identical retry, conflicting retry, two concurrent submissions for one operation, retry after revocation and malformed input. A retry after revocation must not disclose the prior result. |
| recovery · SA-09 and SA-10 | Release a synthetic restriction with authority, then separately test a lower role, stale revision, unavailable audit and an attempt to override an independent hold. Verify the audit and persisted state in the product tests. |

Normalize **allow** for authorized execution, **deny** for refusal, **unavailable** for a required check that cannot complete, **limit** for throttling and **replay** for returning or reconciling an already accepted identical operation without a second effect. If a product has a different safe contract, document and test it independently. Never rewrite observations to make the sample pass.

These cases cover common decisions. Route discovery, business rules, client release integrity, notification health, live status, restore exercises and the remaining SA-01 to SA-11 requirements need their own evidence.

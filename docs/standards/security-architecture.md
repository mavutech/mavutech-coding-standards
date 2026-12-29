# MavuTech security architecture standard

**Version 1.0 · 29 December 2026** · Applies to new applications and changes to existing security boundaries. Use the [adoption worksheet](security-profile.md) for each product. Keep the filled record in its private project context.

Every sensitive operation needs an answer to four questions. **Who is asking? What are they trying to do? Where does the system decide? How do we know it works?** A screen, a valid sign-in or an application integrity check alone cannot answer all four.

This standard organizes the [security baseline](security.md) into decisions that teams can reuse. [Enterprise Security](enterprise-security.md) governs evidence, exceptions and release decisions. The stricter applicable requirement remains in force. Adoption requires implementation and verification in the consuming product.

## Separate the reusable parts

| Part | Reuse across products | Example |
|---|---|---|
| Decision contract | Meanings of identity, authorization, missing evidence, refusal, incident and release. Minimum tests and evidence. | A restricted actor cannot write through a second client. |
| Product policy | Each product sets eligible roles, protected operations, limits, timing, exemptions and review authority. | A school administrator can edit records only at assigned schools. |
| Integration | A provider-specific component verifies a claim or applies a decision. | A session verifier, device proof service, database rule or notification queue. |

The application supplies trusted facts and the current policy version. One owner defines each rule. Enforce it at every reachable boundary, including direct data access. Reuse policy functions where compatible. When providers use different rule languages, share the expected outcomes and run the same cases against each implementation. Never make a running service fetch its policy from documentation.

## Required decisions

| ID | What the system must do | Evidence for acceptance |
|---|---|---|
| SA-01 · Entry points | Inventory methods, operations, background jobs, uploads, direct subscriptions, service calls, recovery links and callbacks. Assign an owner, data classification and allowed callers. Deny unclassified protected operations. List public exceptions explicitly. | A new or reclassified operation without a reviewed rule fails a check. Test an allowed public operation and a protected neighbor. |
| SA-02 · App origin | Decide where attestation is required, which applications are allowed and whether proof is monitored or enforced. Validate origin proof on the receiving service. Document alternate controls for clients without attestation. | Test valid, wrong-app, missing, expired and unavailable proof. Demonstrate exactly what observing allows and enforcing prevents. |
| SA-03 · Identity | Verify session validity, intended service, expiry and revocation. Separate users, staff, services and emergency access. Require MFA for privileged humans and fresh authentication for sensitive changes. Protect enrollment, password reset, recovery and sign-out. | Old sessions lose access after revocation. Reset links expire and cannot be reused. A lower role cannot use privileged recovery. |
| SA-04 · Permissions | Check the current account, tenant, capability, action, record and fields on every protected operation. Obtain those facts from trusted state. Restrict incomplete or locked accounts to explicit allowed paths. | A valid session cannot read a different owner’s record, switch tenant, change a privileged field or keep revoked permissions through an open subscription. |
| SA-05 · Request safety | Validate type, size, allowed fields, operation state and destination. Authenticate callbacks, verify freshness and stop replay. Quarantine untrusted uploads. Treat model output and retrieved tool instructions as untrusted inputs. | Invalid input stops before effects. Replayed callbacks, unsafe files and unapproved tool actions have no privileged effect. |
| SA-06 · Abuse resistance | Bound work before and after login, including recovery, long-lived connections and expensive jobs. Choose trusted actor, operation and network signals. Never trust arbitrary proxy headers. Preserve access for unrelated accounts on shared networks. | Exercise the approved limit, a request beyond it, cooldown, shared networks and provider failure. Confirm bounded work and an unaffected control account. |
| SA-07 · State and retries | Bind repeatable actions to the actor, resource, payload and operation ID. Recheck authorization at commit and before returning a stored result. Coordinate concurrent updates atomically. Reconcile unknown external outcomes before retrying. | Simultaneous requests, lost responses and delayed callbacks produce the authorized effect once. Changed inputs or revoked access cannot reuse a result. |
| SA-08 · Data access | Protect direct reads, writes, queries, live listeners, files and derived data separately. Give server integrations only required permissions. Keep secrets on trusted systems. Restrict retention, backups and exports. | Run owner, other owner, revoked, guest and privileged tests against actual rules. Compare deployed rules with reviewed source. Test restore and retention. |
| SA-09 · Risk decisions | Separate a signal, a recommendation and an applied restriction. Count distinct verified events within stated windows. Version thresholds, scope and escalation. Missing evidence stays unknown. Exclude historical activity unless explicitly approved. | Test exact boundaries, retries, overlapping signals, positive and negative controls, time changes and replay after release. |
| SA-10 · Response | Persist the current restriction and its reason. Ensure new and existing sessions respect it. Deduplicate notices and provide bounded retries and delivery monitoring. Require an authorized, audited release of the current incident only. | A failed write cannot appear as a completed action. A stale review cannot clear a newer or unrelated hold. A recovered queue sends one notification. |
| SA-11 · Operations | Assign alert, rollback and recovery owners. Limit access to audit data and redact evidence. Record caller class, outcome, time, policy revision, reason and correlation reference. Protect build credentials and review dependency changes. | Verify tamper resistance, redaction, notification health, safe rollback, source revision and independent deployment evidence. |

## One operation, one decision record

For a consequential action, record the **operation** and resource scope, the **trusted facts** and time they were verified, the **policy** and version used, the **required outcome**, the **effect actually committed** and a safe reference to supporting evidence. Do not copy raw credentials, personal records or request bodies into logs. Apply retention rules before collecting evidence.

| Situation | Required behavior |
|---|---|
| Mandatory identity, permission or integrity evidence is missing | Decline the operation. If the verifier is unavailable, return a recoverable unavailable result and stop the protected change. Never count an outage as abuse. |
| Optional risk information is missing | Record unknown. Continue only if all mandatory controls pass and the approved policy permits it. |
| A new rule is in observation | Record the recommendation separately. Do not apply its penalty or send an enforcement notice. Preserve independent safeguards. |
| An external operation may have completed | Retain the original operation reference. Resolve the provider outcome before repeating any effect. |
| An automated restriction is disputed | Verify authority and the current incident. Record the reason, preserve independent holds and confirm the resulting access. |

## Adoption and release

1. **Design.** Record assets, actors and data flows. Classify each client and service entry, including recovery and alternate paths. Identify which rules are shared and which depend on the product. An exclusion requires a reason, owner and review date.
2. **Build.** Protect each boundary in its owning system. Reuse the existing authentication, authorization, audit and delivery components. Avoid copying thresholds into clients or maintaining multiple competing lists. Keep enforcement out of untrusted clients.
3. **Test.** Require the applicable control cases on changes. Fail on missing coverage. Exercise real boundaries with isolated identities and simulated external effects. Label tests, source inspection, configuration checks and live behavior separately.
4. **Release.** Record the reviewed revision, protected environment, owner authorization, test evidence, deployment receipt, monitoring, stop conditions and last safe version. Use observation only for optional risk policies. Required authorization stays active. Zero observed events cannot establish an error rate.
5. **Maintain.** Update the private profile whenever a rule, route, permission, provider or dependency changes. Follow the existing incident path on unexpected access or restriction, audit failure, service degradation or failed recovery. Roll back the affected control without erasing evidence. Track exceptions under ES-08 until independently verified.

## Reusable acceptance checks

Use the [offline checker and test definitions](../../security-checks/README.md) with isolated boundary tests. Record scope and retain the underlying proof. Put product-specific cases in the consuming project.

## Related standards

- [Node APIs](node-api.md), [web](react-web.md), [native apps](react-native.md) and [HTTP clients](axios.md) define implementation responsibilities.
- [Firebase](firebase.md) and [direct data access](firebase-data-access.md) illustrate platform-specific enforcement. [AI security](ai-security.md) covers model and tool permissions.
- [Enterprise QA](enterprise-qa.md), [Enterprise DevOps](enterprise-devops.md) and [ticket lifecycle](ticket-lifecycle.md) cover acceptance evidence, release checks and closure.
- [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/) provides additional verification requirements. [OWASP authorization guidance](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) explains default denial and per-request checks. Using this guide alone confers no certification.

# Security adoption worksheet

Copy this worksheet into the private project context. Keep the public [architecture standard](security-architecture.md) as the source for SA-01 through SA-11. Reference its exact revision. Update the profile with every affected feature and review it after a release.

## Scope and owners

Record the application, environment, source revision, deployment identifier, review date and responsible owner. List assets, sensitive data classes, clients and supported versions, service accounts, administrative roles, recovery paths and external providers. Identify who can approve an exception and who can restore service.

## Operation register

Create one row per distinct policy. List all operations it covers, including methods and aliases. Keep routes with different permissions separate. The following rows are fictional examples.

| Operation | Actor and scope | Trusted checks | Decision owner | Failure result |
|---|---|---|---|---|
| Read a class list | Assigned teacher, current school | Active session, school membership, class assignment | Class service and direct read rules | Deny access outside assigned class |
| Publish results | School administrator, current term | MFA, current permission, valid term, approved data, operation ID | Results service | Reject invalid change or return the authorized prior result once |
| Receive a delivery callback | Approved notification provider | Signature, time, message reference, replay check | Notification service | Refuse invalid messages, ignore an accepted duplicate |

## Evidence register

For each SA control, record affected operations, authoritative code or provider rule, configuration source, mode, tests and owner. Use **enforced**, **monitoring**, **disabled**, **unknown** or **not applicable**. Record the actual environment and verification time. A source default and deployed value require separate entries.

| Control and operation | Allowed case | Denied or degraded case | Expected and actual effects | Evidence and remaining gap |
|---|---|---|---|---|
| SA-04 · Read a class list | Assigned teacher gets their class | Same teacher requests another school | Expect no records for the second request | Example only. Supply test result, rule version and reviewer. |

## Product decisions

Document thresholds, time windows and boundary handling, proof scope and allowed providers, recovery exceptions, data retention, alert recipients, response-time tolerance, outage behavior, customer impact and supported rollback. Record which settings can change at runtime. For every exception include risk, compensating control, owner, approval, expiry and retest.

## Handover

Link the test run, provider evidence, deployed revision comparison and monitoring window. Record sample size, unavailable cases, missed and incorrect actions, incident contact, stop conditions and rollback proof. Mark unresolved items explicitly. Never place credentials, customer examples or internal operational settings in public material.

## AI service register

Use the [provider decision guide](ai-provider-decisions.md). Fill in one entry per purpose and installation in the private project. Keep secret values and customer records out of this register.

| Decision | Record |
| --- | --- |
| Purpose | Owner, role, user confirmation, source and permitted fields, local substitution |
| Provider | Eligible models, routers, destinations, processing locations and who can read input |
| Restrictions | Training, retention exceptions, key isolation, fallback, unknown fields and policy expiry |
| Costs | Owner-approved limits, reservation, reconciliation, cancellation and handling of unknown charges |
| Operation | Disabled by default, stop owner, reversal procedure, independent deployment and activation evidence |
| Proof | Synthetic test cases, expected and actual calls and effects, reviewed version, live status and next review |

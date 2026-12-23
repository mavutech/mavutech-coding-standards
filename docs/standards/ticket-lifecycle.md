# Ticket lifecycle and definition of done

Use this standard for stories, bugs, technical tasks, and verification work in any tracker. Map the steps to the project's available statuses and resolution reasons.

## Define and preserve the outcome

- Apply the [Tickets skill](../../tickets/SKILL.md). Identify one outcome, the evidence required, the exact closing condition, exclusions, dependencies and approval authority. Link each prerequisite and any existing follow-up. Check access, environment, data and required decisions before starting.
- Separate work that can finish independently. Implementation can finish before release. A release may precede activation. A decision ticket can finish with a documented hold only when its original criteria permit that outcome. Keep mandatory controls, independent verification and explicit owner gates.
- At start, preserve the approved acceptance criteria and scope using the tracker's history or a dated snapshot. A new requirement goes to a linked follow-up or an explicit scope decision. Record who approved any change, when, why and which evidence still applies. Never remove, weaken or transfer a condition to obtain closure. Record newly found material risks under the applicable mandatory control or a linked finding.
- Resolve routine technical choices within delegated authority. Reuse prior approvals only for their stated scope. Escalate only a material decision, missing authority or an unresolved dependency. State the proposed action and consequence once. Continue independent work.

## Resume from evidence

Read the current ticket, linked evidence, last decision and open blockers first. For each criterion, record the expected and actual outcome, status, date, relevant version, environment, platform and a safe evidence link. Use the existing ticket or linked test record. A reference to one shared result suffices wherever it applies.

| Evidence found | Required action |
| --- | --- |
| Verified pass for the required behavior and conditions | Reuse it. Skip the test, including after a handoff or restart. |
| Missing, inconclusive, stale by an explicit requirement, or mismatched evidence | Name the exact gap. Check only the missing condition. Zero observations cannot show a success rate. |
| Fix, relevant change, new failure or conflicting evidence | Record what changed and why the earlier result is insufficient. Retest the affected behavior and required regression scope. Preserve unrelated passes. |
| Failure without a change or new evidence | Stop repeating the attempt. Record the cause or next diagnostic step. Continue other work. |

A different ticket number, a new session or an open parent alone never justifies repeating a test. Follow any mandatory rerun policy and cite the trigger. An approved measurement series is one planned check. Do not restart or extend it silently.

## Update and close

1. As each result is verified, update its checkbox and attach the evidence in the authorized tracker. Batch related results in one edit. Keep failed, blocked, partial and untested items unchecked, with their actual status. A failed requirement cannot be offset by other passes.
2. Mark work **In progress** while advancing it. For a genuine **Blocked** item, record the exact unmet condition, supporting evidence, responsible role, smallest action that unblocks it and where to resume. Use one current checkpoint. Keep earlier evidence as history. Do not repeatedly request the same input while it is pending.
3. Mark **Complete** as soon as every required condition and approval within scope is verified. Link separate pending releases or activations without keeping unrelated completed work open. Use **Failed** if execution has exhausted the permitted attempts. Map these states to the tracker's available statuses. A failed attempt is never a completed resolution.
4. Before writing, check for concurrent edits. Preserve unrelated work. Read back saved checkboxes, evidence, state and resolution. Verify board status separately when applicable. If the write result is ambiguous, read before retrying. If blocked from writing, preserve the exact pending update and distinguish verified work from tracker state.
5. Complete the parent only after required children, parent-level criteria and approvals are complete. Record approved deferrals and links. Reopen a completed ticket if it missed its original criteria. Track separate regressions and new requirements separately.

**Example.** A signed phone read can complete an installation check. A later ticket asking for production PIN success rates needs PIN observations. Reuse the signed read, identify the missing PIN data and leave customer activation untouched. If an existing ticket explicitly requires approved limits, a proposed limit leaves that checkbox open.

If the work is cancelled, duplicated, or superseded, use the appropriate resolution and link the replacement when one exists. Record the reason so it remains distinguishable from completed work.

## Keep the record

Retain completed tickets, their links, and decisions as project history. Archive them from active views when useful. Delete a ticket only under an authorized retention, privacy, or security exception. Apply the relevant retention and access rules to linked artifacts and evidence.

Record the tested change or version, checks and outcomes, approvals, and any unresolved work. Use approved private evidence locations for sensitive material and keep credentials and personal records out of ticket text. When the tracker cannot be updated, state the verified completion result and the specific status change still pending.

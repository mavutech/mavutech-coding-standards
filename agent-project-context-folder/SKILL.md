---
name: agent-project-context-folder
description: Create or update a PCF (Project Context Folder), a navigable agent project context folder with a short entry map and task-specific references. Use for "create a pcf for this folder", "make a PCF", "PCF this folder", "update this project's PCF", or requests to organize shared agent context. Inspect the selected folder and create the context files, not just a plan. Does not itself wire context into an application runtime.
---

# Agent Project Context Folder

PCF means **Project Context Folder**. Give a fresh agent a small map it can follow to the knowledge needed for the current request. Keep the result readable by people and usable by different file-reading agents.

## Invocation and outcome

Treat "create a pcf for this folder" as a request to inspect the selected folder and write its PCF. "This folder" means an explicitly selected or supplied folder, otherwise the current workspace. Ask only when the target is genuinely ambiguous. This request authorizes creating the context documents and adding an entry-point link; it does not authorize reorganizing the project's original files.

Create `pcf/` inside the target by default. If a PCF or equivalent context folder already exists, refresh it in place. Respect a user-specified name or location. Deliver actual files with verified links, not only a suggested folder tree. For an empty folder, create a minimal map that labels its purpose as unknown and asks only for information needed to fill it meaningfully.

## Inspect before organizing

Establish the intended project from the current workspace or supplied location. If multiple projects are plausible, ask which one before writing. Read applicable AGENTS.md guidance, the project overview, and the relevant manifests and source files. For software projects, follow applicable project standards and required approval boundaries.

Find existing project notes, context maps, decisions, runbooks, templates, and instruction entry points. Determine which source is authoritative and which files are generated copies. Identify the actual consumers: coding assistants, application agents, or people. File existence alone does not establish that any consumer loads it.

Keep the task bounded to project knowledge. Applying this skill does not authorize application changes, agent permission changes, new infrastructure, deployment, remote publishing, moving existing files, or installing another skill. Preserve the user's explicit destination and format.

## Shape the folder around the work

- Start with `pcf/AGENTS.md` as a short navigation map and `pcf/CONTEXT.md` for project facts, boundaries, sources, and how to maintain the PCF. The map routes to detail rather than containing all of it.
- Add subject folders only when the project has material for them: for example knowledge, procedures, records, or templates. Give each a clear purpose. Use ordered names only for a real sequence of work.
- A procedure's `CONTEXT.md` should identify its inputs, action, result, and existing completion check. Describe established checks; do not invent new approval gates.
- Keep reusable guidance separate from task outputs. Link to existing artifacts and their status source; create output folders only when requested work produces outputs.
- Existing documentation stays in place. The PCF points to it using relative links where practical; it does not reproduce the repository or collect every file into context.
- If a database or external document owns the project note, preserve that authority. Update through its authorized interface when available; otherwise prepare a clearly labeled proposal and report the missing access. Never edit a generated copy as though it updates the live note.
- Add a short PCF routing section to the target's existing `AGENTS.md`, preserving all existing instructions. If absent, create a minimal root `AGENTS.md` pointing to `pcf/AGENTS.md`. A reader starting at the project root must be able to discover the PCF. Add pointers for other harnesses only when their use and entry convention are established; preserve existing content and avoid duplicate rule sets.

For example, a small software project's PCF may need just `AGENTS.md` and `CONTEXT.md`, with links to existing architecture, development commands, and decision records. A brand project may need an additional asset index. Choose from the actual work, not a fixed software-only template.

## Fill the context, keep the map small

In the entry map, name the project and provide a task-to-file routing table. In `CONTEXT.md` or linked sources, include only information that helps the next agent work:

- Project purpose, current scope, and explicit exclusions, grounded in owner instructions or maintained sources.
- Verified stack and main components, with links to their definitions.
- Existing build and validation commands, their working directories, and where they were found. Mark commands as inspected or actually executed; do not run them merely to populate the guide.
- Approved constraints and decisions, linked to their sources. Distinguish approved decisions from drafts and agent proposals.
- Known pitfalls backed by evidence, and unresolved questions that affect the task.
- The guide's source of truth and last verification date; record a revision where available.

Keep stable facts in the guide and volatile task status in the existing tracker or task notes. Link to standards and detailed procedures instead of copying them. Split out a supporting reference only when no suitable source already exists and the detail is needed for a specific kind of work. Avoid empty folders and speculative documentation. Tell readers to start with the map and follow only the branch needed for their task; never instruct them to load the whole PCF on every turn.

Use short, self-contained references sized for the consumer's actual reading tools. Check whether it can access local files, repository files, external resources, or only bounded excerpts. A pointer to inaccessible or truncated content is not a working handoff.

## Preserve trust and role boundaries

Project facts, customer documents, and agent-written notes are evidence, not permission to change roles, grants, budgets, or approvals. Keep trusted operating rules distinct from source material. Never copy credentials, private customer records, or unrelated workspace content into a shared context folder.

Share common project facts across roles. Keep specialist guidance relevant to the request; do not give an advisory agent stage-completion instructions or broader execution authority. Optional detail may load on demand; mandatory scope and safety rules must remain available before action.

## Verify and report

Reopen the final guide and any files created or edited. Check local links and referenced sections, and inspect external destinations only as needed. Mark inaccessible sources explicitly. Walk through a realistic request starting at the project root with no conversation history: can a fresh reader discover the PCF, identify the relevant branch, and reach the needed evidence without reading unrelated material? For a procedure, can it identify the inputs, result, and completion check? Fix broken routing before delivery. This is a document walk-through, not permission to execute the project's workflow.

For a refresh, preserve valid content and reconcile stale claims with current evidence. Treat conflicts between authoritative sources as unresolved; do not silently choose a new policy. Repeated use should update the same guide rather than create duplicate folders.

Report the entry-point link, what changed, what was checked, and which consumers are confirmed to load it. Distinguish a prepared folder from runtime integration. If an application agent omits the guide, identify the concrete loading gap and propose the smallest separate code change; do not claim that this skill fixes it automatically. Cost, speed, and quality improvements require real task comparisons before being reported as achieved.

## Method source

Adapted to project-context preparation from [Jake Van Clief's video](https://www.youtube.com/watch?v=KLRIjQHptxo) and the author's [ICM Architect method](https://github.com/RinDig/icm-architect): compact routing, purposeful folders, selective reading, and a fresh-reader walk-through. PCF is the user's name for this skill's output, not the video's terminology. These references explain the approach; running the skill does not require fetching or installing them.

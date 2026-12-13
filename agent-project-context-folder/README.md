# Agent Project Context Folder (PCF)

Create a small, navigable context folder that helps an agent start useful work without reading the whole project. This repository is the source of truth for the skill; installed copies should be refreshed from it.

## Install by sharing this link

Give a compatible assistant this request:

> Install the agent-project-context-folder skill from https://github.com/mavutech/mavutech-coding-standards/tree/main/agent-project-context-folder for use across my projects on this machine. Preserve any local customizations if it is already installed.

The repository must be accessible to the account doing the installation. Installing on one machine does not install on other machines. Repeat the request on each machine or assistant where you want it available.

## Codex

Use Codex's skill installer with the repository `mavutech/mavutech-coding-standards` and path `agent-project-context-folder`, or give it the installation request above. The destination is `$CODEX_HOME/skills/agent-project-context-folder`, normally `~/.codex/skills/agent-project-context-folder`.

For a manual installation, copy this entire folder from a trusted checkout into that destination. Keep `SKILL.md` directly inside the named skill folder, with `agents/openai.yaml` beneath it. No dependencies or build steps are needed for the skill itself. Compare an existing installation before replacing it; retain deliberate local edits or resolve them with the owner.

The skill is available on a subsequent turn after discovery refreshes. Its explicit invocation is `$agent-project-context-folder`.

## Other assistants and use without installation

For an assistant supporting `SKILL.md`, put this folder in that assistant's documented skill directory. `agents/openai.yaml` is Codex UI metadata; the workflow itself is plain Markdown. Discovery locations differ by assistant, so do not assume Codex's path works everywhere.

For any assistant that can read files, say:

> Read `agent-project-context-folder/SKILL.md` in my Mavutech standards checkout, then create a PCF for this project folder.

If standards are mounted as `.standards`, the path is `.standards/agent-project-context-folder/SKILL.md`. In Copilot you can reference `#file:.standards/agent-project-context-folder/SKILL.md`; other assistants should use their file-reading tools. An installed standards snapshot may also provide this path under its root.

The existing `setup.sh` configures Copilot instructions. It does not install this skill into Codex or other assistants. Use one of the options above.

## Use

Say **Create a PCF for this folder**. To refresh it, say **Update this project's PCF**.

For a local project, the default destination is `<project>/pcf/`. You can choose any other destination. For an external project, a website URL is enough; development code is not required.

Examples:

> Create a PCF for https://example.com and save it at C:\Projects\example-pcf.

> Create a PCF for this project under /Users/me/Research/client-pcf.

An exact destination is used directly, without another nested `pcf` directory. If you provide only a parent folder, the skill creates a named child. If an external project has no destination and no established output location, it asks where to save it while researching accessible material.

The skill inspects the target and normally creates:

- `pcf/AGENTS.md`: a short task-to-file map.
- `pcf/CONTEXT.md`: project facts, constraints, sources, and maintenance guidance.
- Additional references only where useful material exists.
- A short link in the project's root `AGENTS.md`, preserving existing instructions.

For a standalone external PCF, `AGENTS.md` and `CONTEXT.md` sit directly in the chosen destination. Its own map is the entry point; unrelated parent instructions are left alone. Website research records source URLs and access dates, distinguishes observations from site claims and inferences, and leaves unavailable implementation details explicitly unknown. It does not modify the website.

An existing equivalent context folder is updated in place. Existing documentation remains authoritative and is linked rather than copied. Generated PCFs belong to their projects; do not commit customer project knowledge to this standards repository.

## Completion and limits

Check the finished files, links, and a realistic request starting from the project root. A repeated invocation should maintain the same folder and preserve unrelated files. Report which references were inspected and any inaccessible sources.

Creating a PCF does not wire it into an application's own agent runtime, synchronize a live database note, or prove cost savings. Those require their own authorized work and evidence.

## Updates

Change the skill in this repository, review and publish through the existing standards process, then refresh installed copies. Record the source commit when reproducing a particular version. Project PCFs remain independent project artifacts; refreshing the skill does not rewrite all of them.

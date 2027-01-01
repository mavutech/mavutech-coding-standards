# mavutech-coding-standards

Single source of truth for all Mavutech / Technically Focused engineering standards.
Every project references this repo. Shared standards and skills live here; generated project context lives with its own project.

**Version 1.2.0** — Project Context Folder (PCF) skill added alongside reports and tickets.

---

## What's In Here

```
mavutech-coding-standards/
  copilot-instructions.md       # Master decision engine — applied globally in VS Code
  setup.sh                      # New machine setup script

  audit/
    README.md                   # How to run an audit
    audit-prompt.md             # Full audit execution logic (reference in Copilot)

  reports/
    README.md                   # How to use the reports skill
    SKILL.md                    # Structured reports and plans workflow

  tickets/
    SKILL.md                    # Required ticket title, body, and readiness checks

  agent-project-context-folder/
    README.md                   # Install and use the PCF skill on another machine
    SKILL.md                    # Create or refresh a project's navigable context folder
    agents/openai.yaml          # Codex display name and invocation prompt

  docs/standards/
    react-web.md                # React web — components, hooks, styling, routing, security
    react-native.md             # Expo/React Native — components, navigation, security
    redux.md                    # RTK and legacy Redux patterns
    axios.md                    # API client, interceptors, token refresh, security
    firebase.md                 # Firestore, Auth, Functions, Security Rules
    node-api.md                 # Express architecture, response envelope, security
    jsdoc.md                    # Documentation requirements for all code
    localization.md             # i18n standards and key naming conventions
    unit-tests.md               # Jest patterns for frontend, backend, security tests
    analytics.md                # Firebase Analytics, event naming, PII rules
    security.md                 # Cross-cutting security — auth, input, AI threat vectors
    security-architecture.md    # Security decisions and required outcomes across applications
    security-profile.md         # Worksheet for each private project
    enterprise-security.md      # Trust, identity, data protection, and security verification
    firebase-data-access.md     # Selectable read/write patterns and direct-access protection
    ai-security.md              # Product assistants and AI developer/tool boundaries
    ai-provider-decisions.md    # AI data classes, privacy, fees, verification and shutdown
    enterprise-qa.md            # Acceptance traceability, design comparison, defects and retesting
    enterprise-devops.md        # CI/CD, artifact integrity, rollout, and operations
    refactor-guide.md           # Audit and refactor workflow with security checklist
    ticket-lifecycle.md         # Tracker-neutral completion, approval, and retention
```

---

## Security architecture

Start with the [MavuTech security architecture standard](docs/standards/security-architecture.md) and the [private project worksheet](docs/standards/security-profile.md). They connect the security baseline with the application, service, data and operations controls. Use the [reusable acceptance checks](security-checks/README.md) to verify isolated results.

## New Machine Setup

```bash
git clone git@github.com:mavutech/mavutech-coding-standards.git
cd mavutech-coding-standards
bash setup.sh
```

Restart VS Code after running setup.

---

## Adding This to a Project

```bash
git submodule add git@github.com:mavutech/mavutech-coding-standards.git .standards
git commit -m "chore: add mavutech-coding-standards submodule"
```

---

## Running a Codebase Audit

Type any of these in VS Code Copilot chat:
```
audit this project
audit this codebase
run an audit
score this codebase
how enterprise grade is this
```

Then reference your files and the audit prompt:
```
#file:.standards/audit/audit-prompt.md
#file:src/
#file:package.json
```

You get back a scored markdown report across 8 categories with a risk-ordered remediation plan.
See `audit/README.md` for full instructions.

---

## Creating Reports and Plans

Reference the reports skill when you need a clear report, assessment, proposal, or plan:

```text
Use #file:.standards/reports/SKILL.md and create a report on [topic].
```

The output includes a summary, key points, a useful table, risks with mitigations,
recommendations, and next steps. Implementation still requires explicit approval.

---

## Daily Development Workflow

### Project Context Folders

Say **"Create a PCF for this folder"** to prepare a small context map and references for agents working on a project. Say **"Update this project's PCF"** to refresh it. Existing instructions and source documents are preserved.

Local PCFs default to `<project>/pcf/`. For an external website, supply its URL and a location: the skill creates a dedicated project directory with a root `AGENTS.md` and a `pcf/` child. No development code is required; explicit PCF-only destination overrides remain supported.

Install the skill from [agent-project-context-folder](agent-project-context-folder/README.md). That page includes a shareable installation request, Codex and manual installation options, and usage without installation. Adding the standards submodule alone does not install a skill into an assistant's discovery directory.

### Development and tickets

For ticket creation or review, use `tickets/SKILL.md` (or `.standards/tickets/SKILL.md` in a project). Every ticket requires an `AREA - CODE - Action` title, such as `FE - SE01 - Add button`, plus Description, Problem, Solution, and testable Acceptance criteria. Include Technical details when needed. Define the evidence, finish line, exclusions and approval authority before starting. Follow the [ticket lifecycle](docs/standards/ticket-lifecycle.md) to reuse verified results, record blockers and update the tracker. These instructions guide agents. They install no background service or tracker automation.

Copilot reads `copilot-instructions.md` automatically on every prompt.
Before generating any code it will pause, confirm the task, declare which standards apply,
propose analytics events, flag security implications, and confirm test priority.

For focused work, reference specific standards:
```
#file:.standards/docs/standards/redux.md
#file:.standards/docs/standards/security.md
```

For refactoring:
```
Refactor this file. #file:.standards/docs/standards/refactor-guide.md
```

---

## Updating Standards

```bash
# Edit files in this repo, then:
git add .
git commit -m "standards: [what changed and why]"
git push

# In each project repo:
git submodule update --remote .standards
git commit -m "chore: update mavutech-coding-standards to latest"
```

## Security standards layout

Updated 2026-12-25. Shared requirements live in [Security](docs/standards/security.md); evidence and release decisions remain in [Enterprise Security](docs/standards/enterprise-security.md). Frontend responsibilities stay in [React web](docs/standards/react-web.md), [React Native](docs/standards/react-native.md) and [Axios](docs/standards/axios.md). Backend enforcement stays in [Node API](docs/standards/node-api.md); [Firebase](docs/standards/firebase.md) covers service integration.

Use [Firebase data-access patterns](docs/standards/firebase-data-access.md) when choosing who owns reads/writes and [AI security](docs/standards/ai-security.md) for product assistants or development agents. The [Tickets skill](tickets/SKILL.md) requires relevant security outcomes and proof within existing ticket headings. [Enterprise DevOps](docs/standards/enterprise-devops.md) owns actual pipeline/release gates. No new framework or standalone security application is prescribed. Consuming projects must adopt the reviewed standards revision and implement/test the controls; editing this repository does not update their pinned submodules, installed skills or live services.

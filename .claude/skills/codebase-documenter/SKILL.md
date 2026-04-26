---
name: codebase-documenter
description: Authoring-only. Write, create, or generate technical documentation — READMEs, architecture diagrams (C4 in Mermaid), API reference, inline docstrings. Scales detail to codebase complexity. Audits existing docs and proposes a diff before writing anything. Triggers include "write README", "document the codebase", "document architecture", "create C4 diagram", "system context diagram", "container diagram", "API docs", "document this module". Does NOT perform code review, architecture review, or spec scanning — see `code-review`, `architecture-review`, and `spec-scan` skills for those.
---

# Codebase Documenter

Last updated: 2026-04-19

Write documentation for a technical audience. Default tone: professional programmer — the reader knows how to clone a repo and run a command; they do not need hand-holding. Adjust *only* if the project's audience is genuinely non-technical.

## Hard rules (non-negotiable)

1. **Audit first, write second.** Never generate a new doc until Phase 1 (audit) and Phase 2 (proposal + user approval) are complete.
2. **`Last updated: YYYY-MM-DD`** on every generated Markdown file, below the top-level heading. Required by user global rule.
3. **Professional tone.** Lead with invariants, constraints, and trade-offs. Reject "get running in 5 minutes!" phrasing, emoji gratuitously sprinkled for vibes, and any "don't worry if you're new to X" caveats unless the project explicitly targets novices.
4. **Cite code with `path:line`.** Never paraphrase what a function does — point to it. When referencing shapes that span many lines, give the file and an anchor name.
5. **Defer docstring rules.** For projects with their own AGENTS.md / conventions (e.g., this repo's `src/AGENTS.md` and `tests/AGENTS.md`), follow those. Don't override.
6. **Augment, don't duplicate.** If content exists elsewhere, link to it; don't re-state it. If it's wrong, flag it in the proposal.
7. **Restructuring requires explicit approval.** Moving, splitting, or merging existing files is only allowed after the user says "yes" to the proposal in Phase 2.
8. **Use C4 + Mermaid for architecture visuals.** No ASCII architecture diagrams beyond 3–5 boxes. No PlantUML, no draw.io exports. See `references/c4-syntax.md`.

## Workflow

### Phase 1 — Audit

Enumerate what exists before proposing anything. Produce a gap table.

```
├── Root README.md?              present / missing / stale
├── docs/
│   ├── architecture/            present / missing
│   ├── API.md                   present / missing / out-of-date
│   ├── CONFIGURATION.md         present / missing
│   └── decisions/               present / missing
├── AGENTS.md chain              enumerate all
└── Inline docstrings            sample coverage: high / low / mixed
```

Report format:

| Doc type | Exists? | Location | Health |
|----------|---------|----------|--------|
| README | yes | `./README.md` | stale — no install steps |
| Arch (Context) | no | — | — |
| Arch (Containers) | no | — | — |
| API reference | partial | `docs/API.md` | covers 3/7 endpoints |
| ADRs | no | — | — |

Also run a **complexity triage** (see [Complexity rubric](#complexity-rubric) below) to tier the project.

### Phase 2 — Propose

Present a concrete diff plan. Block until the user approves.

```
Proposed changes:
  CREATE  docs/architecture/c4-context.md
  CREATE  docs/architecture/c4-containers.md
  CREATE  docs/API.md  (currently partial; full rewrite)
  UPDATE  README.md    (add "Invariants & constraints" section; refresh install)

  NO CHANGE: docs/CONFIGURATION.md (current content is accurate)
  NO CHANGE: docs/decisions/ (ADRs are the user's responsibility)

Restructuring (requires explicit yes):
  NONE

Rationale:
  Complexity tier: Medium (see [signals]).
  Gaps: missing architecture visuals; API doc covers 3/7 endpoints.
```

For restructuring proposals, list every source → target with a one-line reason. Never move or delete without an explicit "yes".

### Phase 3 — Generate

Write per complexity tier. Use `assets/templates/` as starting points; load `references/*.md` on demand.

Per file:
1. Fill the template with project-specific content.
2. Replace placeholders with real examples from the code (cite `path:line`).
3. Render any Mermaid block mentally — validate syntax before saving.
4. Add `Last updated:` at today's date.
5. Cross-link related docs.

### Phase 4 — Verify

- [ ] `Last updated:` present on every new or edited `.md`.
- [ ] All Mermaid blocks parse (no unmatched braces, all aliases defined before use).
- [ ] All `path:line` citations point to real locations.
- [ ] All internal links resolve.
- [ ] No duplication with existing docs.
- [ ] Review checklist in `references/doc-types-playbook.md` passes.

Report back with a short summary: what was created, what was updated, anything deferred to the user.

## Complexity rubric

Tier determines how many documents to produce. Signals are OR'd — one strong signal promotes.

| Tier | Signals | Recommended deliverables |
|------|---------|--------------------------|
| **Simple** | <2k LOC AND single module AND no external services | `README.md` only. Sections: what it is, invariants, install, usage, troubleshooting. No separate architecture doc. |
| **Medium** | 2k–20k LOC OR 3–10 modules OR 1–2 external integrations | `README.md` + `docs/architecture/c4-context.md` + `docs/architecture/c4-containers.md`. Add `docs/API.md` if there's an HTTP/SDK surface. Add a short `docs/architecture/overview.md` narrative if containers need cross-referencing. |
| **Complex** | >20k LOC OR microservices OR async workflows OR multi-team OR multi-region deployment | All Medium + one `c4-components-{feature}.md` per non-trivial container + one `c4-dynamic-{flow}.md` per critical flow (auth, payments, sagas) + `c4-deployment.md`. Add `docs/decisions/` for ADRs. |

**Signal examples:**
- "single module" = everything in one logical layer; no clear separation between API / service / storage.
- "async workflows" = message queues, scheduled jobs, retries, compensation — anything where the request/response model breaks down.
- "non-trivial container" = a container whose internal shape is surprising or frequently modified.

**C4 override rule:** Tier signals are a starting point, not a mandate. Before producing any C4 diagram, ask: *would a new engineer learn something non-obvious from this diagram?* If the architecture is conceptually straightforward — a single app talking to one database, a CLI with no service boundary, a script pipeline — skip all C4 diagrams regardless of tier. A `README.md` with a clear prose description is more valuable than a diagram that maps 1-to-1 with what the code already makes obvious. Only draw C4 when there is genuine structural complexity: multiple distinct boundaries, non-trivial data flows, or deployment topology that surprises.

When in doubt, ask the user. Do not over-produce — four diagrams that nobody reads is worse than two diagrams that everyone reads.

## Recommended doc-type list (authoritative)

The skill picks from this set only. If a user requests something outside this list, confirm scope before generating.

| Doc type | File | When |
|----------|------|------|
| Project README | `./README.md` | Always |
| System Context diagram | `docs/architecture/c4-context.md` | Medium+ |
| Container diagram | `docs/architecture/c4-containers.md` | Medium+ |
| Architecture narrative | `docs/architecture/overview.md` | Medium+ if containers need cross-referencing |
| Component diagram | `docs/architecture/c4-components-{feature}.md` | Complex, per non-trivial container |
| Dynamic diagram | `docs/architecture/c4-dynamic-{flow}.md` | Complex, per critical cross-container flow |
| Deployment diagram | `docs/architecture/c4-deployment.md` | Complex, for production systems |
| API reference | `docs/API.md` | Any public HTTP/SDK surface |
| Configuration reference | `docs/CONFIGURATION.md` | Non-trivial config surface |
| ADRs | `docs/decisions/00X-{title}.md` | Complex, or when a decision is load-bearing |
| Inline docstrings | In source files | Always, but deferred to project's own rules |

## C4 essentials (compressed)

Full reference: `references/c4-syntax.md`. Anti-patterns: `references/c4-anti-patterns.md`. Advanced patterns (microservices, event-driven, deployment, CQRS, multi-region): `references/c4-advanced-patterns.md`.

### Hard rules

1. **Every element has**: name, type, technology (where applicable), one-line description.
2. **Unidirectional arrows only.** `BiRel` is banned — split into two `Rel` statements that name each direction.
3. **Label every arrow with an action verb + technology/protocol.** `Rel(web, api, "Fetches expenses", "JSON/HTTPS")` — not `"uses"`.
4. **≤20 elements per diagram.** Split by bounded context when over.
5. **Always include a title.** `title System Context — Personal Accountant`.
6. **Typed aliases**: `Container` (deployable), `ContainerDb` (database), `ContainerQueue` (topic/queue), `Component` (non-deployable, inside a container). Containers and components are different kinds of thing — never mix.
7. **Start at Level 1.** Context + Container together are sufficient for most teams. Only add Component / Deployment / Dynamic when they earn their keep.

### Output locations

```
docs/architecture/
├── c4-context.md           # Level 1 — required for Medium+
├── c4-containers.md        # Level 2 — required for Medium+
├── c4-components-{X}.md    # Level 3 — one per non-trivial container
├── c4-dynamic-{flow}.md    # One per critical flow
└── c4-deployment.md        # Level 4 — for production systems
```

### When to split a diagram

- More than 20 elements.
- Mixed ownership (multiple teams) at Container level — promote to Systems instead and give each team its own Container diagram.
- Mixed logical/physical concerns — split logical into Container, physical into Deployment.

## Existing-doc-aware behavior (project-specific)

Before proposing anything in **this** project (Personal-Accountant), the audit MUST read:

- Root `AGENTS.md` — Global Rules, Workflows table, Context Files routing.
- `.claude/CLAUDE.md` and `.claude/rules/*.md` — rule entry points.
- `docs/AGENTS.md` — docs-local rules.
- `docs/spec.md` — project conventions and tech specs.
- `docs/CONFIGURATION.md` — runtime configuration surface.
- `docs/code-review-playbook.md`, `docs/architecture-review-playbook.md` — workflow canonical playbooks. Never duplicate their content; link to them.
- `docs/codebase-analysis.md`, `docs/redesign-roadmap.md` — may be stale; the audit should report their health.
- `src/AGENTS.md`, `tests/AGENTS.md` — if present, they own docstring rules for those trees.

Default stance for this project: **augment with cross-links**, not rewrite. The repo already has solid playbooks and an AGENTS.md chain; new docs should plug gaps (architecture diagrams, missing API reference), not re-explain what's there.

## File layout

```
.claude/skills/codebase-documenter/
├── SKILL.md                           # This file
├── references/
│   ├── c4-syntax.md                   # Full Mermaid C4 syntax
│   ├── c4-anti-patterns.md            # Anti-patterns (load when generating diagrams)
│   ├── c4-advanced-patterns.md        # Microservices, event-driven, deployment
│   └── doc-types-playbook.md          # README / Arch / API / Comments conventions
└── assets/templates/
    ├── README.template.md
    ├── ARCHITECTURE.template.md
    ├── API.template.md
    └── CODE_COMMENTS.template.md
```

Load `references/` on demand, not eagerly. `doc-types-playbook.md` is the default companion when writing prose-heavy docs; `c4-*` references are the default companions when writing any architecture diagram.

## Non-overlap with sibling skills

| If the user asks for... | Use skill... |
|-------------------------|--------------|
| Write / create / generate docs (any kind) | **codebase-documenter** (this) |
| Review code for quality/security | `code-review` |
| Review the existing architecture's soundness | `architecture-review` |
| Extract or audit project conventions | `spec-scan` |
| Review CLAUDE.md and referenced docs for leanness | `review-claude-md` |

Words to watch: "document the architecture" → this skill. "review the architecture" → `architecture-review`. When ambiguous, ask.

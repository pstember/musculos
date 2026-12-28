# [PROJECT_NAME]

<!-- TODO: one-paragraph description of what this project does and who it's for. -->

This repo was bootstrapped from [`agentic-project-template`](https://github.com/pstember/agentic-project-template), a personal starter template for projects developed with AI coding agents (Claude Code, Codex, etc.) doing a substantial share of the implementation work. Delete this paragraph once the project has its own identity.

## Using this template

Create a new repo from it with GitHub's **Use this template** button, or:

```sh
gh repo create <owner>/<name> --private --template pstember/agentic-project-template --clone
```

First-time setup checklist (delete this section once done):

- [ ] Replace `[PROJECT_NAME]` in `README.md`, `AGENTS.md`, and `CLAUDE.md`.
- [ ] Fill in `[YEAR]` and `[COPYRIGHT_HOLDER]` in `LICENSE` (or swap the license).
- [ ] **Set the code owner** in `.github/CODEOWNERS`: replace `@your-github-handle` and uncomment the `*` line. It ships commented out so copies don't route reviews to the template author.
- [ ] Once the stack is chosen, replace the lint/typecheck/test/build `TODO`s in `AGENTS.md` and `.agents/skills/verify/SKILL.md`.
- [ ] Work through the remaining `TODO` markers: `grep -rn TODO --exclude-dir=.git .`
- [ ] Optionally configure branch protection on `main` (CODEOWNERS routes reviews but doesn't block merges by itself).

## Documentation Map

This table is the **single source of truth** for where documentation lives. If you're about to write a new doc, check here first — extend an existing file before creating a new one. See [`docs/agents/domain-docs.md`](docs/agents/domain-docs.md) for the reasoning behind this rule.

| Topic | Location | Audience |
|---|---|---|
| How agents should work in this repo | [`AGENTS.md`](AGENTS.md) | Agents (Claude Code, Codex, humans reviewing agent output) |
| Why past decisions were made | [`.brain/decisions/`](.brain/decisions/) | Agents + humans |
| Agent-facing how-tos (git workflow, issue triage, orientation) | [`docs/agents/`](docs/agents/) | Agents |
| Product/feature specs | [`docs/product/specs/`](docs/product/specs/) | Humans + agents |
| Setup / getting started | <!-- TODO: link once this exists --> | Humans |

<!-- TODO: replace/remove the rows above as the project's actual doc set grows. Keep the table itself. -->

## Getting Started

<!-- TODO: install steps, how to run, how to test. -->

## Status

<!-- TODO: is this a prototype, actively maintained, archived, etc. -->

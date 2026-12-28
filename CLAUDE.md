# [PROJECT_NAME]

This repository uses `AGENTS.md` for detailed agent-facing instructions and `README.md` as the source of truth for what this project is, its Documentation Map, and current status. Do not maintain a separate competing specification in this file — if you find yourself writing more than a pointer here, that content belongs in `AGENTS.md` or `README.md` instead.

For the authoritative documentation map, see [Documentation Map](README.md#documentation-map) in `README.md`.

## Codebase Orientation

Before any implementation or architecture work, read [`docs/agents/codebase-orientation.md`](docs/agents/codebase-orientation.md) for how to get oriented in this codebase before making changes.

## Decision History

Before changing established logic, behavior, or data shapes, check [`.brain/decisions/`](.brain/decisions/) for a relevant ADR. `.brain/README.md` indexes decisions. Do not make implementation choices that contradict an accepted ADR without explicitly superseding it.

## Agent skills

See [`docs/agents/README.md`](docs/agents/README.md) for the full index. Highlights:

- **Git workflow** — branch-per-deliverable, never merge to `main`/protected branches without explicit human consent. See [`docs/agents/git-workflow.md`](docs/agents/git-workflow.md).
- **Pre-push review** — run the `verify` skill before opening a PR. See [`docs/agents/pre-push-review.md`](docs/agents/pre-push-review.md).
- **Issue tracking** — see [`docs/agents/issue-tracker.md`](docs/agents/issue-tracker.md) and [`docs/agents/triage-labels.md`](docs/agents/triage-labels.md).

**Dual-tool setup:** this project may be worked on with both Claude Code and Codex CLI (see `.claude/` and `.codex/`). Shared skills live canonically under `.agents/skills/`, symlinked into both tool directories — if a tool-specific skill file looks empty, it's probably a symlink. Edit the canonical copy under `.agents/skills/`.

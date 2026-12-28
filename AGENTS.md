# Agent Operating Manual — [PROJECT_NAME]

This is the operating manual for any agent (Claude Code, Codex, or otherwise) working in this repository. `README.md` is the source of truth for what the project *is*; this file is the source of truth for how to *work on it*.

## New work intake

Before writing code for a non-trivial request:

1. **Check `.brain/decisions/`** for an existing ADR that governs the area you're about to touch. If one exists and your approach contradicts it, either follow the ADR or explicitly propose superseding it — don't silently diverge.
2. **Check `docs/product/specs/`** for a spec covering the feature area, if one exists.
3. If the request is ambiguous or has multiple reasonable approaches, ask before implementing rather than guessing — see the "grill" pattern in your global skill set if one is configured.

## Codebase Orientation

See [`docs/agents/codebase-orientation.md`](docs/agents/codebase-orientation.md) before any implementation or architecture work.

## Decision Log (`.brain/`)

- `.brain/decisions/NNN-slug.md` — one architectural/product decision per file, numbered sequentially.
- `.brain/README.md` indexes them.
- **Never delete or silently rewrite an accepted decision.** If circumstances change, add a dated note superseding it in place, or file a new ADR that explicitly supersedes the old one.
- Only add an ADR for decisions that would be genuinely confusing to re-derive from the code later (a non-obvious tradeoff, a rejected alternative, a constraint from outside the codebase). Don't ADR routine implementation choices.

## Code quality gates

<!-- TODO: once this project has a language/stack, fill in the actual commands (lint, typecheck, test, build). Until then, keep this section as a placeholder so `docs/agents/pre-push-review.md` has something concrete to point at. -->

- Lint: `<!-- TODO -->`
- Type check: `<!-- TODO -->`
- Tests: `<!-- TODO -->`
- Build: `<!-- TODO -->`

## Git workflow

See [`docs/agents/git-workflow.md`](docs/agents/git-workflow.md) for full detail. Summary:

- One branch per deliverable, named `<type>/<short-description>-<issue-number>` where applicable.
- Conventional commit messages (`feat:`, `fix:`, `docs:`, `chore:`, `refactor:`, `test:`, `perf:`, `ci:`).
- **Never merge to `main` (or any protected branch) without explicit, current-conversation human consent.** This is mechanically enforced for Claude Code by `.claude/hooks/guard-pr-merge.sh` (blocks the `gh pr merge` command outright when the target is a protected branch) — but treat it as a hard rule regardless of which tool you're running in, since the hook doesn't (yet) exist for every agent tool. A human approving a merge once does not imply approval for future merges.

## Pre-push review

Run the `verify` skill (canonically at [`.agents/skills/verify/SKILL.md`](.agents/skills/verify/SKILL.md), symlinked into both `.claude/skills/` and `.codex/skills/`) before opening a PR. See [`docs/agents/pre-push-review.md`](docs/agents/pre-push-review.md).

## Pull requests

- Use `.github/pull_request_template.md` — fill it in, don't leave placeholder text. `pr-lint.yml` will fail the PR if literal `TODO` markers remain in the body.
- Reference the issue being closed (`Closes #NNN`) in the PR body, not just the title.
- Note any ADR the PR touches, adds, or supersedes.

## Issue tracking

See [`docs/agents/issue-tracker.md`](docs/agents/issue-tracker.md) and [`docs/agents/triage-labels.md`](docs/agents/triage-labels.md).

## Agentic development boundary

This project may be worked on by both a human and one or more AI agents, sometimes unattended. Keep the boundary explicit:

| Action | Agent may do autonomously | Requires explicit human approval |
|---|---|---|
| Read code, run tests, explore | Yes | — |
| Open a PR | Yes | — |
| Merge a PR into a protected branch | No | Always |
| Add/change a dependency | Yes, if low-risk and documented in the PR | Security-sensitive or license-affecting deps |
| Rewrite or delete an accepted ADR | No | Always — supersede instead |
| Push directly to a protected branch | No | Never — always via PR |
| Rotate/change secrets, credentials | No | Always |

<!-- TODO: adjust this table as the project's actual risk profile becomes clear. The point isn't the specific rows — it's having *a* explicit table instead of assuming shared understanding. -->

## Dual-tool setup

This repo is set up to work with both Claude Code (`.claude/`) and Codex CLI (`.codex/`). Skills that both tools should share live canonically under `.agents/skills/` and are symlinked into each tool's own skills directory — edit the canonical copy, not the symlink. If you add a tool-specific hook, put it under that tool's own directory (`.claude/hooks/`, `.codex/hooks.json`) since hook schemas differ between tools; don't assume a hook wired for one tool works for the other without checking.

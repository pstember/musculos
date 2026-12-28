---
name: verify
description: One-command pre-push verification — deterministic gates, adversarial diff review, and a self-improving accuracy log. Use before every push/PR.
---

# verify

Run this before opening a PR or pushing to a shared branch. It is the pre-push review pattern documented in [`docs/agents/pre-push-review.md`](../../../docs/agents/pre-push-review.md) — read that first for the rationale.

## Phase 1 — Scope the diff

Get the diff against the base branch (e.g. `git diff main...HEAD`). Classify it:

- **Docs/config-only** (no source logic changed): skip to Phase 4.
- **Logic changed**: continue to Phase 2.

## Phase 2 — Deterministic gate battery

Run this project's actual quality gates. <!-- TODO: replace the placeholder below with real commands once this project has a stack; keep the phase structure. -->

```
<!-- TODO: lint command -->
<!-- TODO: typecheck command -->
<!-- TODO: test command (prefer running only tests affected by the diff when the tooling supports it) -->
<!-- TODO: build command -->
```

A gate that isn't actually run isn't a gate — don't mark this phase complete without having executed the commands.

## Phase 3 — Adversarial diff-scoped review

For logic changes, review the diff adversarially against:

- [`ACCURACY-INVARIANTS.md`](ACCURACY-INVARIANTS.md) (this project's accumulated regression corpus — start empty, grows over time).
- General correctness: does this do what it claims, including edge cases the happy-path tests might miss?
- Security: input validation, injection, secrets, auth boundaries.
- Silent failures: swallowed errors, fallbacks that mask real problems.
- Test coverage: does the diff include tests for its own new behavior, or just implementation?

Prefer running this as a fresh sub-agent invocation rather than continuing in the same context that wrote the change — a reviewer primed by having just written the code is a weaker reviewer.

## Phase 4 — Verdict

State plainly: ready to push, or not, and why. Don't hedge into an unstated verdict.

## Phase 5 — Self-improvement reflection

If this run surfaced a gap the deterministic gates or the adversarial checklist should have caught but didn't, append an entry to `ACCURACY-INVARIANTS.md` describing the failure mode concretely enough that a future review would catch it.

**Promotion rule:** this reflection loop may only *add* to the regression corpus, never remove or weaken an existing entry. If an invariant turns out to be wrong or obsolete, that's a separate human-reviewed PR — not something the loop does to itself.

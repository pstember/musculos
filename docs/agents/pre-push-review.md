# Pre-push review

Before opening a PR, run the `verify` skill — canonically at [`.agents/skills/verify/SKILL.md`](../../.agents/skills/verify/SKILL.md), symlinked into `.claude/skills/verify` and `.codex/skills/verify` so it's invocable from either tool.

## What it does

1. **Scope the diff.** Classify it — is this docs/config-only, or does it touch real logic? Docs/config-only changes can skip the heavier steps below.
2. **Deterministic gate battery.** Run whatever this project's actual lint/typecheck/test/build commands are (fill these in as `AGENTS.md`'s "Code quality gates" section once they exist). A gate that isn't run isn't a gate.
3. **Diff-scoped adversarial review.** For logic changes, have an agent (ideally a fresh one, not the one that wrote the change) adversarially review the diff against `ACCURACY-INVARIANTS.md` plus general correctness/security concerns. The point is a second pass that isn't primed to agree with the first pass's reasoning.
4. **Verdict.** State clearly whether the change is ready to push, and why.
5. **Self-improvement reflection.** If the review process itself found a gap (a bug class the deterministic gates didn't catch, a review question that should always get asked), append a note to `ACCURACY-INVARIANTS.md` describing it — but see the promotion rule below.

## The promotion rule

The reflection loop may only **add** invariants or coverage — never silently weaken or remove one. Don't let an agent decide on its own that a past invariant is no longer needed; if one turns out to be wrong or obsolete, that removal goes through a human-reviewed PR of its own, same as any other change to the regression corpus. This keeps the accuracy floor monotonically non-decreasing even as agents iterate on the process itself.

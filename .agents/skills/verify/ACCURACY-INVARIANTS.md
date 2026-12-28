# Accuracy invariants — regression corpus

This file is an **append-only** log of bug classes or review gaps this project's `verify` skill has actually caught (or missed and then learned from). It starts empty. Every entry should be a concrete, previously-real failure mode — not a hypothetical "we should probably check for X."

## Rules

- **Append-only in spirit.** New entries get added freely by the `verify` skill's self-improvement phase. Removing or weakening an existing entry requires a separate, human-reviewed PR — never let the loop quietly disarm itself.
- Each entry should be specific enough that a reviewer reading it would know exactly what to look for, not just a vague category.
- If an entry gets promoted into an actual automated check (a lint rule, a test, a CI gate) rather than relying on an agent remembering to look for it, note that here so it's clear the manual check is now belt-and-suspenders, not the only defense.

## Entries

<!-- None yet. Add entries here as real gaps are found, in the form:

### <short title>

**Found:** <date, or PR/issue reference>
**Failure mode:** <what went wrong concretely — inputs/state → wrong behavior>
**What to check:** <what a reviewer should look for to catch this in the future>
**Promoted to automation:** <yes/no — if yes, where>

-->

### Training log across tabs

The first mobile review found that navigating in a second tab could overwrite recently checked sets in another tab. Open two tabs, record a warm-up and nonconsecutive sets in the first, change days in the second and reload. The marks must survive. Check that CSV export identifies each completed set and keeps warm-ups separate.

Automated in [the workout test](../../../tests/workout.cjs).

### Global figure styles leaking into new drawings

The muscle map sets `stroke-width` on every `figure path`. The first movement drawings used a `stroke-width` attribute, which that rule overrode, so solid limbs became thin sticks in the page while an isolated preview looked right. Check new SVG drawings inside the real page, on a phone and a desktop width.

Automated in [the workout test](../../../tests/workout.cjs).

### Overlapping screen lock requests

Two quick calls to `awake()` each requested a lock, and only the last could be released. The screen then stayed on after the timer stopped. Check that async browser resources have one owner and that a fast start and pause releases them.

Automated in [the workout test](../../../tests/workout.cjs).

# 002 — Keep set results in flat keys, separate per swap

**Status:** Accepted

## Context

Logs live in `localStorage` under `vtaper-3w-log-v2`. Two open tabs merge their changes key by key. We added weight and reps for each set, and swaps when a machine is taken.

## Decision

- Each set is one string, `mem.sets['week-day-exercise-set'] = 'kg|reps'`. Either side can be blank.
- A swapped exercise adds its name to the key: `week-day-exercise~Name`. This applies to ticks, notes, warm-ups and sets.
- An empty string means cleared. Keys are never deleted, because the merge cannot see a deletion.
- The storage key stays the same. Older logs load without `sets`.
- Timers use their own key, `vtaper-timers-v1`. They expire after 12 hours.

## Alternatives considered

- **Arrays of objects per exercise.** Rejected: the merge would overwrite a whole exercise when two tabs edit different sets.
- **One shared result per slot, whatever the exercise.** Rejected: a swap would mix push-up reps with dumbbell weights and spoil the suggestions.
- **Filling in reps when a set is ticked.** Rejected: guessed reps would trigger false advice to add weight. Only the weight carries over from the set before.

## Consequences

- Renaming an exercise in the code orphans its swapped results.
- Reordering exercises within a day breaks existing logs, as it already did for ticks and notes.

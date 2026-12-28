# Codebase orientation

Before implementing or architecting anything, get oriented first. What that means concretely will change as this project grows:

## Early on (small codebase)

Just read `README.md`, skim the top-level directory structure, and read the files directly relevant to the task. There's no substitute for a structural map yet because there isn't enough structure to map.

## Once the codebase grows

Consider adding a deterministic, non-LLM structural-map generator so agents (and humans) can orient in a new session without re-reading the whole tree. [CodeSight](https://github.com/Houseofmvps/codesight) is one such tool (AST-based, ~200ms, no LLM calls) that generates a wiki of routes/components/libraries. It is **not** wired into this template by default, because it adds setup weight (a CI drift-check step, a `npx codesight --wiki` regeneration habit) that isn't worth paying until the codebase is big enough that "just read the source" stops being fast.

If you do adopt a tool like this later:

- Treat its output as a map of **where things are**, never as a substitute for reading the actual implementation. A wiki entry telling you a function exists is not the same as knowing what it does.
- Wire a CI check that regenerates the map and fails the build if it drifts from what's committed — a stale map is worse than no map, because it's confidently wrong.
- Document the regeneration command somewhere obvious (this file is a fine place).

<!-- TODO: once this project has real structure, replace this section with either (a) a pointer to an actual orientation tool/wiki, or (b) a short hand-written map of the major subsystems. -->

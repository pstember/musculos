# Musculos · V-Taper

[Open the three-week workout](https://pstember.github.io/musculos/) · [Phone PDF](https://pstember.github.io/musculos/workout.pdf) · [Offline ZIP](https://pstember.github.io/musculos/workout.zip)

Three strength sessions, four runs, two 30-minute swims and a Sunday rest day. The main leg work falls on Monday to allow recovery before Friday’s 12–16 km run. Lifting stops at 55 minutes including the warm-up.

## Using the workout

- In Safari, choose the week and day. Tap an exercise to see the muscles involved, technique and set checklist. Tap **Plan** to jump back to the full session.
- Amber labels identify warm-ups. Check them separately. **Set + rest** logs a working set and starts its rest timer. The play button starts a timer on its own.
- Start **Session** for an independent gym clock. Pause it before cardio. Keep the page in the foreground for timer sounds. Reloading stops timers.
- Results stay in local browser storage on this device. Use **Logbook → Export all weeks** for a CSV backup before changing browsers or websites. Nothing you log is sent to GitHub.
- In Safari, use **Share → Add to Home Screen** for quick access. For a reliable offline reference on iPhone, open the PDF and choose **Share → Save to Files**.

## Getting started

Python 3.9 or newer builds the single HTML page and ZIP with the standard library. Run these commands from the project root.

```sh
python3 build.py
python3 -m http.server 8080 --directory public
```

Open [localhost on port 8080](http://localhost:8080). The app has no server-side code. The PDF in `public/workout.pdf` is a separate input. Changes to exercise prescriptions should also be reflected in that document.

## Tests

Use Node.js 20 or newer with Playwright and Chromium installed.

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node tests/workout.cjs
```

Set `CHROMIUM_PATH` to use an existing Chromium binary. The tests cover timers, both appearances, the exercise maps, progress across tabs, CSV export and phone layouts. They run against the local build with network requests intercepted. Test in Safari on an iPhone to confirm platform-specific behaviour such as screen wake and sound.

## Publishing

GitHub Pages serves the root of the `gh-pages` branch. After building and testing, publish the contents of `public/` at that branch’s root, including `.nojekyll`. A change to `main` alone leaves the live site unchanged.

## Documentation Map

| Topic | Location | Audience |
|---|---|---|
| How agents should work in this repo | [`AGENTS.md`](AGENTS.md) | Agents (Claude Code, Codex, humans reviewing agent output) |
| Why past decisions were made | [`.brain/decisions/`](.brain/decisions/) | Agents + humans |
| Agent-facing how-tos (git workflow, issue triage, orientation) | [`docs/agents/`](docs/agents/) | Agents |
| Product/feature specs | [`docs/product/specs/`](docs/product/specs/) | Humans + agents |
| Getting started | [Build and run](#getting-started) | Developers |
| Workout data and progression | [src/data.js](src/data.js) | Coaches and developers |
| Session layout, maps and timers | [src/](src/) | Developers |
| Phone PDF with muscle maps | [workout.pdf](public/workout.pdf) | Athletes |
| V-taper plan without maps | [Eight-page programme](docs/programmes/three-week-v-taper-and-running.pdf) | Athletes |
| Earlier full-body alternative | [Plan and comparison](docs/programmes/holiday-training-plan.pdf) | Athletes |

The earlier alternative assumes four easy runs. The live programme accounts for a long run on Friday. Choose one programme for the block.

## Credits

Muscle illustrations are adapted from react-native-body-highlighter under the MIT licence. Inter and Barlow Condensed use the SIL Open Font License. The licence texts are embedded in [the page template](src/index.html). Muscle highlighting is approximate and varies with technique.

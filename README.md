# Musculos · V-Taper

[Open the three-week workout](https://pstember.github.io/musculos/) · [Phone PDF](https://pstember.github.io/musculos/workout.pdf) · [Offline ZIP](https://pstember.github.io/musculos/workout.zip)

Three strength sessions, four runs, two 30-minute swims and a Sunday rest day. The main leg work falls on Monday to allow recovery before Friday’s 12–16 km run. Lifting stops at 55 minutes including the warm-up.

This block runs from 28 December 2026 to 17 January 2027. Week 1 differs because of a missed Monday and three days without a gym. In weeks 2 and 3, Tuesday's run is easy and Wednesday's is hard. Wednesday adds light split squats, Tuesday and Saturday add calf raises, and Thursday has light arm and shoulder work before the swim. See [src/weeks.js](src/weeks.js). The PDF still shows the usual week.

## Using the workout

- In Safari, choose the week and day. Tap an exercise to see how the movement looks, how to do it well, the muscles involved and the set checklist. **Play movement** animates the drawing. Tap **Plan** to jump back to the full session.
- The warm-up steps sit below the plan on lifting days.
- Amber labels identify warm-ups. Check them separately. **Set + rest** ticks a working set and starts its rest timer. The play button starts a timer on its own.
- Start **Session** for an independent gym clock. Pause it before cardio. Keep the page in the foreground for timer sounds. Timers keep counting if the page reloads.
- Type your weight and reps next to each set. Last time’s results show in grey. From week 2, a suggestion tells you whether to add weight.
- Tap **Swap** when a machine is taken. The swap applies to that session only and keeps its own results.
- The app opens on today’s session, counted from 28 December 2026. Change the date in **Guide**.
- **Logbook → Progress** charts pull-ups and lateral raises across the three weeks.
- Results stay in local browser storage on this device. Use **Logbook → Export all weeks** for a CSV backup before changing browsers or websites. **Import** in the same place restores it. Nothing you log is sent to GitHub.
- In Safari, use **Share → Add to Home Screen** for quick access. After one visit with a signal, the published page also opens without one. The PDF shows the original plan only.

## Getting started

Python 3.9 or newer builds the single HTML page and ZIP with the standard library. Run these commands from the project root.

```sh
python3 build.py
python3 -m http.server 8080 --directory public
```

Open [localhost on port 8080](http://localhost:8080). The app has no server-side code. The PDF in `public/workout.pdf` is a separate input. Changes to exercise prescriptions should also be reflected in that document. It has no movement drawings.

Each exercise name in `src/data.js` needs an entry in `src/moves.js`: key poses, a label for each pose and three tips. The tests fail if one is missing.

## Tests

Use Node.js 20 or newer with Playwright and Chromium installed.

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node tests/workout.cjs
```

Set `CHROMIUM_PATH` to use an existing Chromium binary. The tests cover timers, both appearances, the movement drawings, the exercise maps, progress across tabs, CSV export and phone layouts. They run against the local build with network requests intercepted. Test in Safari on an iPhone to confirm platform-specific behaviour such as screen wake and sound.

## Publishing

Merging to `main` publishes the site. The [Test and publish](.github/workflows/test-and-publish.yml) workflow builds the page, runs the tests, then copies `public/` to the root of the `gh-pages` branch. If a test fails, the live site stays as it is. Pull requests run the same tests without publishing.

Commit the rebuilt `public/` folder with your change. The workflow fails if `public/index.html` is out of date.

To publish again by hand, open **Actions → Test and publish → Run workflow** on `main`.

## Documentation Map

| Topic | Location | Audience |
|---|---|---|
| How agents should work in this repo | [`AGENTS.md`](AGENTS.md) | Agents (Claude Code, Codex, humans reviewing agent output) |
| Why past decisions were made | [`.brain/decisions/`](.brain/decisions/) | Agents + humans |
| Agent-facing how-tos (git workflow, issue triage, orientation) | [`docs/agents/`](docs/agents/) | Agents |
| Product/feature specs | [`docs/product/specs/`](docs/product/specs/) | Humans + agents |
| Getting started | [Build and run](#getting-started) | Developers |
| Workout data, warm-up steps and progression | [src/data.js](src/data.js) | Coaches and developers |
| Movement drawings and technique tips | [src/moves.js](src/moves.js) | Coaches and developers |
| Swaps, set results, suggestions and charts | [src/progress.js](src/progress.js) | Coaches and developers |
| Block dates and changed days | [src/weeks.js](src/weeks.js) | Coaches and developers |
| CSV import | [src/transfer.js](src/transfer.js) | Developers |
| Session layout, maps and timers | [src/](src/) | Developers |
| Phone PDF with muscle maps | [workout.pdf](public/workout.pdf) | Athletes |
| V-taper plan without maps | [Eight-page programme](docs/programmes/three-week-v-taper-and-running.pdf) | Athletes |
| Earlier full-body alternative | [Plan and comparison](docs/programmes/holiday-training-plan.pdf) | Athletes |

The earlier alternative assumes four easy runs. The live programme accounts for a long run on Friday. Choose one programme for the block.

## Credits

The movement drawings are original and generated by `src/moves.js`. Muscle illustrations are adapted from react-native-body-highlighter under the MIT licence. Inter and Barlow Condensed use the SIL Open Font License. The licence texts are embedded in [the page template](src/index.html). Muscle highlighting is approximate and varies with technique.

# Release verification

Use a disposable copy of the source, Node 24 and Python 3.11 or later. Keep real save files and environment secrets out of the checkout and test processes. The game itself only requires Node. The commands below run locally. They do not deploy, contact players or need a login.

## Fast local checks

```sh
node --test tests/*.test.js
node scripts/audit.js --quick
python3 -B tests/replay.py --edition 3 --quick
```

## Repeat visits

```sh
node scripts/regulars.js --save
python3 -B tests/regulars.py --save
```

The first command measures 36 profiles of 100 consecutive automatic rolls, then 12 games pinned to each of the 100 venues. It calls the same blank-roll picker as the browser with reproducible test bytes. These are construction measurements, separate from gameplay completions. It compares adjacent rule sets, opening rules, room and puzzle graphs and the options and facts displayed by each board. The graph calculation ignores names, locations’ proper names, dates, quantities and staff. A hundred different graphs can still share a familiar way of thinking.

The second command plays the same 4,800 automatic and pinned games through an isolated local server. It uses the actual browser seed picker, the public atlas and a Python reader. The first puzzle a player solves can differ from the first one placed by the generator. `visitors-v3.json` reports the observed solving order and measures adjacent runs in the same profile.

## Independent replay

Run the full progression below in a fresh checkout. The reports directory is scratch space in these commands. A large run can take many minutes and is separate from the small hosting process.

```sh
node scripts/audit.js
python3 -B scripts/summary.py --save
python3 -B tests/replay.py --edition 3 --save
EDITION=3 node scripts/navigation.js --save
node --expose-gc --max-old-space-size=256 scripts/bench.js --save
```

The audit includes 14,275 configurations. Every one of the 255 nonempty category choices is crossed with all three difficulty levels and all three lengths. The venue cross adds 7,200 single-category cases and 900 mixes, covering every venue, difficulty and length. A separate cohort fixes the settings for 1,000 seeds. The CSVs contain configurations and structural measurements. Keep all six `reports/fingerprints-v3-*.csv` parts together. Use the same output directory for the audit, recount, navigation and Python reader.

The JavaScript client completes games through the normal JSON endpoints. A second player in Python constructs its own answers from public evidence. It sees the facts after discovering and fitting the pieces. The separately implemented readers in `tests/readers.py` and `tests/field.py` cannot import the JavaScript builders. The player does use structured data, including the marked physical edges. This checks a different question from visual legibility. Browser runs and manual play are also needed.

The navigation check tracks actual room, loose items, mounted evidence and solved work. It explores valid next states, simulates refusals and checks for any position with no path to the ending. It also compares counts of solved subsets and possible orders with an independent traversal. The full release run can partition the CSVs by row into separate `REPORT_DIR` directories, keeping all six names and headings. Sum per-part counters, keep the largest `maxStates`, require disjoint input seeds and compare totals with the unsplit audit. A single process gives the same result with the command above.

For an earlier edition, repeat the first three full commands with `--v2` for audit and summary and `--edition 2` for replay. Use `--legacy`, `--legacy` and `--edition 1` for the first edition. The [previous verification guide](VERIFY-V2.md) describes the second-edition comparison.

## Browser checks

Install the test tools outside the application tree. Set `AXE_SCRIPT` to a local copy of axe-core’s `axe.min.js` to run accessibility checks. The browser tests allow setting `CHROMIUM`, `FIREFOX` or `WEBKIT` to paths to compatible Playwright builds. These tools are unnecessary on the serving host.

```sh
python3 -m venv ../puzzle-browser-tools
. ../puzzle-browser-tools/bin/activate
python3 -m pip install playwright
python3 -m playwright install chromium firefox webkit
for engine in chromium firefox webkit
do
  BROWSER_ENGINE="$engine" CAPTURES="shots/$engine" BROWSER_REPORT="$engine.json" python3 -Bu tests/browser.py
  BROWSER_ENGINE="$engine" python3 -Bu tests/plates.py
  BROWSER_ENGINE="$engine" AUDIO_REPORT="audio-$engine.json" python3 -Bu tests/audio.py
done
```

The plates check renders every new workshop at multiple sizes and tests for overflow, small controls and unsolicited directions. Each engine exercises the cover, blank selection, pinned and automatic games, shared links, the Whitebrook regression, app controls, wrong answers, hints, inventory, note-taking, room changes, replay and recovery. The full suite includes phone-size viewports down to 320 CSS pixels, desktop and keyboard-only games. The audio harness renders actual production Web Audio nodes in an offline context at full volume and measures signal levels, repeatability and changes of seed. On headless Firefox without an audio device, set `SILENT_DEVICE=1` for the browser UI check only. The offline audio test still has to produce real non-silent samples. Browser emulation does not replace testing on physical phones or with players who use assistive technology.

## Existing games and rollback

For this transition, extract the trusted [previous release](https://github.com/42kyynfqjv-dot/puzzlebox/commit/556b720f7bb18929a597c2fbc1c771ef31e3102d) to `../previous`. The first command requires a complete edition 2 audit. The second runs the actual old and candidate servers using fresh temporary state and an isolated Chromium profile on the same loopback port.

```sh
node scripts/compat.js ../previous
python3 -B tests/upgrade.py ../previous
```

The comparison includes the reported Whitebrook seed and 14,275 second-edition configurations. It checks introduction, venue, navigation, evidence, stations, input positions, aliases, accepted answers and physical marks. The staged test solves the first fitting, collects two items, changes rooms, mounts one item and checks the remaining bag, open work and journal through upgrade, rollback and re-upgrade. The older game must accept another solution. A game started without consent to save must expire when the process stops.

The second part of the staging test keeps a third-edition game in the same profile. It verifies a complete state restore after restart, makes one move from an open tab while the older application runs, checks that neither checkpoint changes and resumes the newer case after re-upgrade. A later move must succeed. The old application cannot play the newer edition. Save the correct reader and restore the compatible release before trying again. Future transitions need a test for the actual version pair being promoted.

## Interpreting a release

The private source ZIP’s `proof/` directory carries the run reports and comparison screenshots. Older measurements retained under `reports/` are historical. For safe installation, health checks and rollback on the small host, see the [Debian guide](DEBIAN.md). Only tested commits advance the release branch. The host administrator controls service units, credentials, polling and recovery.

# Release verification

The full run of `tests/browser.py` plays 41 cases per browser, including the original radio rehearsal, the paper mill loan, three types of parcel collection, an office ticket and the cycle club dedication. The independent reader in `tests/story_reader.py` checks each new collection against a second request for the journal and the completed timeline. `tests/season.py` reports the combinations of venue and stamp ink it encountered. The engine tests include corrupt signature, time, colour, custody and placement examples.

Use a disposable copy of the source, Node 24 and Python 3.11 or later. Keep real save files and environment secrets out of the checkout and test processes. The game itself only requires Node. The commands below run locally. They do not deploy, contact players or need a login.

## Fast local checks

```sh
node --test tests/*.test.js
node scripts/audit.js --quick
python3 -B tests/replay.py --edition 3 --quick
```

Read the [story guide](STORIES.md) before editing the narrative. The Node suite checks the catalogue, the order of disclosures and the radio rehearsal. The Python player keeps a separate record of the pages it has earned and compares every quotation with the journal. The browser tests check the opening, a personal detail on an ordinary prop, signed pages, the ending and the illustrated book.

## Repeat visits

```sh
node scripts/regulars.js --save
python3 -B tests/regulars.py --save
python3 -B tests/season.py --save
```

The first command measures 36 profiles of 100 consecutive automatic rolls, then 12 games pinned to each of the 100 venues. It calls the same blank-roll picker as the browser with reproducible test bytes. These are construction measurements, separate from gameplay completions. It compares adjacent rule sets, opening rules, room and puzzle graphs and the options and facts displayed by each board. The graph calculation ignores names, locations’ proper names, dates, quantities and staff. A hundred different graphs can still share a familiar way of thinking.

The second command plays the same 4,800 automatic and pinned games through an isolated local server. It uses the actual browser seed picker, the public atlas and a Python reader. The first puzzle a player solves can differ from the first one placed by the generator. `visitors-v3.json` reports the observed solving order and measures adjacent runs in the same profile. It also counts player roles separately from titles. The test requires 100 distinct player reasons in each automatic run and twelve in each pinned run in this cohort.

The third command visits every position in the latest 3,900-turn rotation once for each selector. Every address gets 39 pinned games and 39 tour games. The independent reader checks the 7,800 cases, all 1,000 local bookings, the 500 illustrations, all 255 nonempty category sets at each difficulty and length for both selectors, and the connection between the opening, the packing copy or form and the final page. It reports distinct pairs of role and problem separately from the case count. Each booking has a short report of its own. The same story structure, public job or line of dialogue can recur.

## Independent replay

Run the full progression below in a fresh checkout. The reports directory is scratch space in these commands. A large run can take many minutes and is separate from the small hosting process.

```sh
node scripts/audit.js
python3 -B scripts/summary.py --save
python3 -B tests/replay.py --edition 3 --save
EDITION=3 node scripts/navigation.js --save
node --expose-gc --max-old-space-size=256 scripts/bench.js --save
node --expose-gc --max-old-space-size=256 scripts/bench.js --visits --save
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
python3 -Bu tests/demo.py
python3 -Bu tests/resize.py
TOUR_REPORT=tours.json python3 -Bu tests/tours.py
INVITATION_REPORT=invitations.json python3 -Bu tests/invitations.py
for engine in chromium firefox webkit
do
  BROWSER_ENGINE="$engine" CAPTURES="shots/$engine" BROWSER_REPORT="$engine.json" python3 -Bu tests/browser.py
  BROWSER_ENGINE="$engine" python3 -Bu tests/plates.py
  BROWSER_ENGINE="$engine" python3 -Bu tests/woodcuts.py
  BROWSER_ENGINE="$engine" OPENING_REPORT="openings-$engine.json" python3 -Bu tests/openings.py
  BROWSER_ENGINE="$engine" AUDIO_REPORT="audio-$engine.json" python3 -Bu tests/audio.py
done
```

The plates check renders every new workshop at multiple sizes and tests for overflow, small controls and unsolicited directions. Each engine exercises the cover, blank selection, pinned and automatic games, shared links, the Whitebrook regression, app controls, wrong answers, hints, inventory, note-taking, room changes, replay and recovery. The full suite includes phone-size viewports down to 320 CSS pixels, desktop and keyboard-only games. The audio harness renders actual production Web Audio nodes in an offline context at full volume and measures signal levels, repeatability and changes of seed. On headless Firefox without an audio device, set `SILENT_DEVICE=1` for the browser UI check only. The offline audio test still has to produce real non-silent samples. Browser emulation does not replace testing on physical phones or with players who use assistive technology.

The tours test plays eight consecutive blank-seed cases on desktop and eight more at one address on a phone-sized screen. It reopens each first invitation and checks for a clean start. The woodcut test checks the bounds and path geometry of 500 newspaper illustrations and 2,500 pictures mounted in different settings. Use `TOUR_SHOTS` and `WOODCUT_SHOTS` to keep the respective proof images in separate local folders.

The recorded theatre demo uses printed controls without reading network responses. The rotation test carries one case through twelve viewport sizes on ten screens, including the picker and the shared invitation. It keeps each panel open during the size changes and checks that its close button stays within reach. The invitation check opens a fresh case at every address and tests customisation, conflicting links and failure of the preview endpoint. The opening check uses a complete rotation of twelve visits at each site. It replays the public states and renders the 1,000 physical discoveries at three viewport sizes. The end-to-end suite separately uses touch, mouse and keyboard to make the discoveries.

## Existing games and rollback

For the visiting programme use the [preceding third-edition server](https://github.com/42kyynfqjv-dot/puzzlebox/commit/3d5f6404bcbedda168bd1dc09938f6a1b20681b0) and the current candidate. Start in a full checkout. Use fresh directories for the previous trees. Run the three full audits above before the comparisons.

```sh
mkdir ../previous ../second-edition
git archive 3d5f6404bcbedda168bd1dc09938f6a1b20681b0 | tar -x -C ../previous
git archive 556b720f7bb18929a597c2fbc1c771ef31e3102d | tar -x -C ../second-edition
node scripts/compat.js ../previous 1 --exact
node scripts/compat.js ../previous 2 --exact
node scripts/compat.js ../previous 3 --exact
node scripts/calendar-compat.js ../previous
python3 -Bu tests/upgrade.py ../previous
python3 -Bu tests/ending.py ../previous
python3 -Bu tests/season_restore.py ../previous
python3 -Bu tests/upgrade.py ../second-edition
```

The comparisons check the three matrices plus specific shared links. They check room layout, puzzle inputs, aliases, accepted answers, physical marks and every JSON-serialisable field of the generated worlds. Story text is composed separately from a world when an occasion or a new discovery becomes visible.

The calendar comparison uses a separate sample of 23,400 third-edition codes. It checks exact worlds and public openings for 15,600 older codes. It compares physical state for all three serial ranges, including 7,800 new codes. `season_restore.py` stages a rollback in three new bookings. It requires a mounted board, another item in the bag, an older server writing a real move and an identical new ending on re-upgrade. During rollback the old application shows its own story for new serials.

The staging test launches the production entry points on a temporary loopback port with a private save directory and a fresh Chromium profile. It solves a fitting at Whitebrook, collects two items, changes rooms and mounts an item. It verifies the open board, bag, room, revision, journal and newly available story through upgrade, rollback and re-upgrade. A second move must succeed. An ordinary unsaved session must expire when the process stops.

A separate completed case is saved at Midvale Wireless. Its last page is checked through a restart, rollback and re-upgrade. A fresh roll must have an empty bag, no ending or inherited illustration and no automatic save preference.

The same browser keeps a third-edition game open at a second venue. The previous third-edition server must read a move from the candidate tab and restore it again in an older client. Re-upgrading must retain the original seed, allow further play and rebuild the correct pages from the saved order. The additional rollback test with an edition 2 server verifies the temporary unavailability notice and preserves the newer bookmark and checkpoint until re-upgrade. These checks never touch a production save directory or restart the live service.

## Interpreting a release

The private source ZIP’s `proof/` directory carries the run reports and comparison screenshots. Older measurements retained under `reports/` are historical. For safe installation, health checks and rollback on the small host, see the [Debian guide](DEBIAN.md). Only tested commits advance the release branch. The host administrator controls service units, credentials, polling and recovery.

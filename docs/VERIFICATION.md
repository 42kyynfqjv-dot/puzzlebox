# First edition verification record

For the current game, follow the [third edition verification guide](VERIFY-V3.md). This record covers the original first edition. Its checkers are developer tools. A live game uses only the Node service, engine and files in `public/`.

## Generating and finishing a case

The full run used **6,175 distinct seeds**. Each game had to start with an accessible lead, use exactly the requested categories, allow access to every room and finish through the normal recovery action. The test players reject any wrong first answer, unexpected hint, missing record, failed request or field reserved for private solution state. The server was bound to an ephemeral loopback port with request quotas disabled for bulk tests. The regular service and separate quota tests use the normal limits.

| Cohort | Settings | Games |
|---|---|---:|
| Stratified | Each of 8 single categories and 8 mixes × 3 difficulties × 3 lengths × 20 seeds | 2,880 |
| All selections | All 255 nonempty subsets × 3 difficulties × 3 lengths | 2,295 |
| Constant settings | Keys, objects, paper, deduction, floor plans and mechanisms, always Classic and Long | 1,000 |

The eight stratified mixes paired keys with objects, deduction with papers, maps with mechanisms, and ciphers with numbers. The other four combined deduction/numbers/mechanisms, ciphers/papers/keys, all six non-arithmetic and non-cipher categories, and all eight categories. Each individual category was played alone 189 times. Each of those groups contains 63 games at each difficulty.

- **JavaScript replay.** [The HTTP player](../tests/player.js) completed 6,175 fresh games, using 100,256 requests to solve 44,314 puzzles. It uses the independent public-board solver from the validator. The generator’s proposed answers are never its input. There were no redraws or board retries on this sample. Negative mutation tests exercise rejection deliberately.
- **Alternate order.** The constant-settings cohort was completed a second time using the opposite priority for visible leads. The 1,000 replays required 21,968 more requests. There were 965 different solve orders between pairs. All 1,000 pairs produced identical chronological journals and endings. Some different orders require a different choice of room, so a simple reversal of priority does not find every alternate path.
- **Separate Python replay.** [A second HTTP client](../tests/replay.py) read the settings columns of the CSV and started 6,175 new games. Its [own rules](../tests/readers.py) import no game or JavaScript code. For example, it follows the capsule through a pneumatic tube, works backwards through drawers and rebuilds the last deduction from the earlier journal. It completed the 44,314 puzzles on the first attempt in 100,483 requests. It did not open hints. Only after completing the run did it compare its per-mode totals with the JavaScript report.
- **Movement and inventory.** [A separate traversal](../scripts/navigation.js) uses the live action reducer with public views, explores individual door steps, chooses when to collect every exposed item and tries every available next puzzle. It preserves room, item and puzzle state, merging visit badges, revisions, notes and counters that have no effect on legality. Reverse traversal from the ending reached every one of the 587,786 states across 1,198,870 transitions. There were at most 1,313 such states in any one case. When grouped by solved puzzles, the state counts and solve-order counts agreed with the faster validator for every seed.

These runs share a sample of seeds. The additional completions do not count as additional seeds. See [JavaScript results](../reports/audit.json), [Python results](../reports/independent.json), [movement results](../reports/navigation.json) and [one row per seed](../reports/fingerprints.csv).

A separate [construction check](../reports/soak.json) generated 32,768 additional cases under a different seed prefix. The generator and validator accepted all 218,210 puzzles. None needed a redraw. This extra batch checked construction, openings and text for missing values. The replay and variety statistics use only the 6,175 audited seeds.

## Measuring structural variety

[The fingerprinting routine](../scripts/fingerprint.js) builds directed graphs with coloured edges. It partitions vertices by colour and neighbourhood, then explores the remaining orderings, skipping only interchangeable twins. It takes the least canonical encoding and records the first 128 bits of its SHA-256 digest. Renumbering the rooms or challenges leaves the result unchanged. The short digest has a theoretical collision risk.

- **Evidence** uses only directed dependencies that transfer evidence between challenges. It ignores mechanics, numerical values, floor plans, story, names and seed.
- **With rooms** adds room membership, entry, doors, required passes and loose clue locations. It ignores compass orientation and decorative details.
- **With modes** labels the evidence graph by the 36 possible mechanics. **Combined** includes mechanics and rooms.
- **History** separately encodes the chronological list of event types, movement paths and custody status. It numbers places in order of first appearance and removes names, times, quantities and prose. These are trace shapes. There are four authored story families, six venues, eighteen treasures and fourteen incidents.

| Sample | Seeds | Evidence | With rooms | With modes | Combined | History | Multiple solve orders |
|---|---:|---:|---:|---:|---:|---:|---:|
| All | 6,175 | 1,350 | 4,833 | 5,861 | 6,099 | 4,014 | 4,692 |
| Fixed Classic, Long | 1,000 | 610 | 1,000 | 1,000 | 1,000 | 995 | 991 |
| Stratified | 2,880 | 669 | 2,027 | 2,592 | 2,809 | 1,737 | 1,964 |
| All selections | 2,295 | 568 | 1,887 | 2,294 | 2,295 | 1,583 | 1,737 |

**Where repetition shows up.** Among 1,116 cases with exactly three puzzles there are just two bare evidence patterns. The six-puzzle group has 30 patterns in 1,782 games. The ten-puzzle group has 1,213 in 2,725. In the fixed group, the most frequent evidence pattern occurs 18 times. Two different rows drawn uniformly from that group have a 0.238% chance of matching on the evidence graph. That figure describes this sample and says nothing about whether a player will recognise a familiar prop.

| Equal-size comparison without the extra 1,000 cases | Seeds | Evidence | With rooms | Multiple solve orders |
|---|---:|---:|---:|---:|
| Gentle | 1,725 | 398 | 1,251 | 1,026 |
| Classic | 1,725 | 498 | 1,345 | 1,285 |
| Expert | 1,725 | 499 | 1,364 | 1,390 |

For more detail, see [groups by actual length, difficulty and individual category](../reports/groups.json). The main [audit](../reports/audit.json) also breaks out every selected single or mix, difficulty and requested length in the stratified run. Summing distinct fingerprint counts across groups overcounts shapes shared by several groups.

## Failure and interface tests

The 21 Node tests cover invalid requests, empty selections, deterministic replay, session separation, concurrent stale submissions, unknown tokens, expiry, eviction, request size, origin and rate limits, direct attempts at the ending, and valid and invalid guesses. They inject impossible travel, cyclic dependencies, duplicate choices, missing exhibits, altered text, broken custody, grading errors and shortened physical solutions. They also render every mode and all 36 combinations of venue and room furnishing. A release smoke test launches a temporary copy of only the four paths documented for deployment.

The Playwright harness starts from the actual root page. It checks a blank chooser, real Tab traversal, touch and keyboard activation, direct room markers and list actions, wrong guesses followed by recovery, all three hints, board-specific controls, the inventory, journal, map, reloading, an expired save and opening a shared link in an independent context. It solves from the browser’s normal responses using the Python reader. The worked `JUNE` example is separate. That script uses recorded interface actions and reads no game data, response bodies or solver output.

**Browser run.** Per browser, 19 isolated contexts, 15 completions, 36 modes, 1,046 counted control activations, 655 layout checks and 262 counted game requests. No unexpected console errors, layout failures or third-party page requests. Chromium also ran axe-core 4.14.1 with WCAG A/AA tags on 119 representative views, with zero reported violations. Automated checks cannot certify accessibility.

- [Chromium 156.0.8078.79](../reports/browser.json) with mobile emulation and touch.
- [WebKit 26.5](../reports/webkit.json) with mobile emulation and touch.
- [Firefox 153.0](../reports/firefox.json) with narrow touch viewports. Playwright's Firefox driver does not emulate a mobile user agent.

The viewports span 320, 375, 390, 412, 1,050 and 1,366 CSS pixels wide. The worked example also passed on the preview server at 390 × 844. These were headless Linux browser engines. An additional Chromium check resized the same open game across 12 viewport sizes from 320 × 568 up to 1,920 × 1,080, including a 568 × 320 landscape orientation. The six main views passed 72 overflow and minimum-height checks. Physical phones, screen readers, the hosted authentication page and live Internet routing were outside this run.

## Compute and memory

The [benchmark](../reports/benchmark.json) ran on Linux x64, Node v24.22.3, one CPU in the affinity set on an AMD EPYC 9V74 host. The server process and local HTTP player shared that CPU. These are local observations. The operating system, Cloudflare connector, public network and other VPS tenants are outside the measurement.

| Generate and validate | Samples | Median | 95th percentile | 99th percentile |
|---|---:|---:|---:|---:|
| Gentle, Short, keys + papers + deduction | 800 | 0.257 ms | 1.583 ms | 6.703 ms |
| Classic, Standard, first six categories | 800 | 0.578 ms | 2.923 ms | 6.406 ms |
| Expert, Long, all categories | 800 | 1.258 ms | 7.294 ms | 10.076 ms |
| Expert, Long, deduction only | 800 | 0.729 ms | 3.271 ms | 5.442 ms |
| Expert, Long, mechanisms only | 800 | 0.971 ms | 4.033 ms | 7.090 ms |

The test warmed up before each group. A separate game process handled 512 consecutive Expert Long starts over loopback at median 4.182 ms and p95 14.077 ms. Server RSS went from 40.3 MiB initially to 144.1 MiB with 512 active games. Heap used after forced collection at that point was 31.9 MiB. Eight concurrent local players then completed 128 full games over 2,910 requests in 3.638 seconds. Peak server RSS reached 158.25 MiB. This throughput test deliberately turns off quotas. Keep them enabled for the family site.

## Repeat the checks

Use Node 24 from the project root. Python 3.12 was used for the second implementation, summary and browser tests. The CSV ships with the project, so you can run the independent checks without first regenerating the sample.

```sh
node --test tests/*.test.js
node scripts/audit.js --quick
python3 tests/replay.py --quick
node scripts/navigation.js --quick
```

The full audit updates the saved JSON and CSV. Other measurements write a report only when requested. The benchmark is most useful when the machine is otherwise idle. On a Linux system where CPU 0 is unavailable, substitute an allowed core.

```sh
node scripts/audit.js
python3 tests/replay.py --save
node scripts/navigation.js --save
python3 scripts/summary.py --save
node scripts/soak.js
taskset -c 0 node --expose-gc --max-old-space-size=256 scripts/bench.js --save
```

For browser development only, install Playwright and its supported browser packages on a test machine. Use a throwaway virtual environment and a temporary npm prefix to keep the game free of test dependencies. A system Chromium, if found, is used first. The `CHROMIUM` variable can point to another executable. Use the Playwright browser installer’s platform prerequisites if needed.

```sh
tools_dir="$(mktemp -d)"
python3 -m venv "$tools_dir/venv"
. "$tools_dir/venv/bin/activate"
python3 -m pip install playwright==1.62.0
python3 -m playwright install chromium firefox webkit
npm install --prefix "$tools_dir" --no-save --ignore-scripts --package-lock=false axe-core@4.14.1
AXE_SCRIPT="$tools_dir/node_modules/axe-core/axe.min.js" BROWSER_REPORT=reports/browser.json python3 tests/browser.py
BROWSER_ENGINE=webkit BROWSER_REPORT=reports/webkit.json python3 tests/browser.py
BROWSER_ENGINE=firefox BROWSER_REPORT=reports/firefox.json python3 tests/browser.py
```

To keep local screenshots for inspection, set `CAPTURES` to an output directory. The current demonstration and rotation tests start a private local server. Both can also take a loopback URL.

```sh
python3 tests/demo.py
python3 tests/resize.py
```

## Deployment checks and limits

The tests ran the packaged Node command with a 256 MiB old-space cap, loopback, a configured public origin, trusted-tunnel mode and normal request quotas. The release smoke test used a temporary port. A wrong origin was refused. The correct origin started a case. The signed Cloudflare Debian package for `cloudflared` 2026.12.2 accepted the documented flags in help mode, including the token-file option. No tunnel was connected or public route created.

This Cloud environment could not create `/run/systemd/` for a full system-manager check. A user-manager syntax check passed on temporary copies with the system-only `DynamicUser=yes` removed. The actual service templates retain that directive. The [installation guide](HOSTING.md) includes verification on the target VPS. Startup, systemd sandboxing, credential delivery, proxy headers, DNS and HTTPS still need confirmation on that host.

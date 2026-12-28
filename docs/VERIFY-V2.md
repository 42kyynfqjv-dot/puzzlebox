# Verifying the second edition

A source checkout needs Node 24. Python 3.11 or later is useful for the independent reader. Only browser tests require Playwright and browser binaries. The live server uses none of these test dependencies. Run everything from the repository root in a disposable checkout.

## Local checks

```sh
node --test tests/*.test.js
node scripts/audit.js --v2 --quick
python3 -B tests/replay.py --edition 2 --quick
```

The quick Python player can reconstruct its 144 settings from the documented strata before the full audit is available. A complete run uses 14,275 settings, including all 255 combinations of the eight categories at each of nine difficulty and length pairs. A dedicated cross of 100 venues, nine settings, the eight single categories and a mix adds 8,100 of these cases. The fixed-settings cohort holds the category set, length and difficulty constant.

```sh
node scripts/audit.js --v2
python3 -B scripts/summary.py --v2 --save
python3 -B tests/replay.py --edition 2 --save
EDITION=2 node scripts/navigation.js --save
node --expose-gc --max-old-space-size=256 scripts/bench.js --v2 --save
```

The audit writes `reports/fingerprints-v2-*.csv` and `reports/audit-v2.json`. Keep them together. The Python reader opens its own cases, independently interprets the exposed props and compares aggregate counts after it finishes. It never reads the proposed solutions. Navigation explores subsets of items, mounted evidence, solved work, reachable rooms and invalid attempts. Structural counts measure generated differences. They cannot measure how fresh a recurrent pattern feels.

## Browser and staging gate

Use a separate test account or a local sandbox. Keep real production data, deployment credentials, service units and external routes out of the test. Set `CHROMIUM`, `FIREFOX` or `WEBKIT` only when the corresponding Playwright browser lives outside its default location. Set `AXE_SCRIPT` to a locally installed axe-core script to include automated accessibility checks.

```sh
python3 -m venv ../puzzle-browser-tools
. ../puzzle-browser-tools/bin/activate
python3 -m pip install playwright
python3 -m playwright install chromium firefox webkit
for engine in chromium firefox webkit
do
  BROWSER_ENGINE="$engine" BROWSER_REPORT="reports/$engine-v2.json" python3 -B tests/browser.py
done
```

The local browser suite covers phones down to 320 CSS pixels, desktop, keyboard operation, each category on its own, mixed games, deliberate errors, privacy, hints and replay links. It opens the Whitebrook regression link directly on a phone and a desktop. It checks the physical labels, missing details on impressions, the two separate prints, absence of undiscovered destinations on a receipt and the actions enabled on the actual controls. Run `python3 -B tests/audio.py` separately for the longer offline rendering tests. [First edition measurements](VERIFICATION.md) are historical.

Before promoting a change, unpack the **trusted prior release** in a sibling directory called `previous`. Both commands below execute code in the supplied checkout. For the comparison command, first create the full matrix with the audit above.

```sh
node scripts/compat.js ../previous
python3 -B tests/upgrade.py ../previous
```

The first comparison includes the reported Whitebrook link plus the full matrix. It compares case identity, positions, layout, custody, deliveries, puzzle and item IDs, input labels and grades, room surfaces, published aliases and matching profiles. Prose and illustrations can improve while the links and accepted moves remain stable.

The staging test starts with the previous server, a temporary checkpoint directory and a new mobile Chromium profile. It solves one fitting, takes two items, moves rooms and uses one find. On the same test origin it starts the candidate, rolls back to the prior server and starts the candidate once more. Each process must restore the opt-in checkpoint in a new tab using the same bookmark, display the journal and commit its own move. The last process must also accept the next solution. The control case started without **Remember on this device** must be gone. The test never accepts an external URL or an existing state directory.

## Release rules

Use an isolated work branch. Run the checks on the source that will ship. Never publish save tokens, environment files, logs with request headers, test profiles or private host information. Verify the current upstream release still matches the version tested for rollback before fast-forwarding `release`. Only the host administrator changes the deployer or system services. See [Debian release card](DEBIAN.md).

# The Puzzle Machine

Pick the kinds of puzzles you enjoy and generate a family mystery. Search the staff lockers of a seaside theatre, mend torn postcards in a prop store or follow a trail through a station. The generator builds a case from local stories, a simulated working day and physical evidence. An old photograph can settle a family argument. A small delivery can save a live radio play. Every visit opens with a reason you came and a problem to untangle. Your story unfolds as you make discoveries. Play at your own pace or share a fresh copy of the investigation.

## Run it locally

Use **Node.js 24**. The game has no npm dependencies, build step, database, remote assets, API key or model calls.

```sh
cd puzzle-machine
node server.js
```

Open [the game](http://127.0.0.1:3000/) in a current browser with JavaScript enabled. Start at the web address printed by the server. Opening `public/index.html` directly cannot reach the game service. Press Ctrl+C to stop. To change the port in a Linux shell, use `PORT=3100 node server.js`.

## Play

1. The home screen starts with **no categories selected**. Pick at least one of Keys & locks, Hidden objects, Torn papers, Deduction, Floor plans, Mechanisms, Ciphers and Numbers. Only selected categories appear. Ciphers and arithmetic are optional.
2. Choose Gentle, Classic or Expert. Short, Standard and Long start at 3, 6 and 10 puzzles. A shorter case grows to fit all your choices. Leave the seed blank for a fresh case. The seed picks from 100 places. You can also pin a location and leave the seed blank. Click **Generate mystery**.
3. Tap an object in the room or select it from the list. Use **Rooms**, **Bag** and **Journal** to explore, inspect your finds and reread dated entries. **Story** brings back the opening and the scenes you’ve uncovered. A loose find can be examined again. There is no timer.
4. Ask for a **Hint** only when you want one. Each nudge is optional, and the final reveal needs confirmation. Tap a choice again to remove it. Music starts only when you press Play.
5. Use **Share** to copy a fresh-start link. A guest sees an illustrated invitation. **Play this case** opens the same mystery at the beginning. **Change settings** brings back the full generator, and **Start fresh** clears all selections. **Resume** on this browser opens the current game or a choice of available saves.

For a radio play on your first shift doing sound effects, try [A Very Short Shower](http://127.0.0.1:3000/?v=3&seed=9055C704B6&venue=radio&kinds=keys.maps.order&level=classic&length=regular). For a short local case, open [What Held Up the Ship](http://127.0.0.1:3000/?v=3&seed=DEW-SALT&kinds=keys.maps.order&level=classic&length=short) or [The Clover Bell](http://127.0.0.1:3000/?v=3&seed=RUSTIC-BAY&kinds=objects.paper.logic&level=classic&length=short) and press **Play this case**. Earlier links keep their original editions. Try [On Loan](http://127.0.0.1:3000/?v=2&seed=9055C704B6&kinds=keys.maps.order&level=classic&length=regular) or [The Little Brass Bird](http://127.0.0.1:3000/?v=1&seed=JUNE&kinds=keys.objects.paper.logic.maps.order&level=classic&length=regular).

For a visit to a favourite place, leave the seed blank and choose a venue. Each address has two local mysteries and a programme of visiting events. A little newspaper cutting closes each visiting story. Try [And Now for the Unveiling](http://127.0.0.1:3000/?v=3&seed=F9AED2095C7-26JL&venue=radio&kinds=keys.maps.order&level=classic&length=regular) or [A Conspiracy of Thanks](http://127.0.0.1:3000/?v=3&seed=A0DDBF52501-V85Y&kinds=keys.maps.order&level=classic&length=regular).

Use touch, a mouse or the keyboard. Tab and Shift+Tab move focus. Space and Enter activate controls. Arrow keys change radio choices. Escape dismisses a dialog. In a room, **M** opens the map, **B** the bag and **J** the journal. Shape descriptions are available on illustrated key and paper puzzles. Motion respects the browser’s reduced-motion setting.

## Saves and sharing

- The seed, selected types, length, difficulty, edition and optional location determine a case. A seed is 1–32 letters, digits, underscores or dashes. Letter case and selection order do not matter. Keep the same game version to reproduce a case.
- The third edition starts with an empty selection on the plain home page. Consecutive blank rolls with the same settings rotate the selection of rules. A four-character position in local storage remembers where the rotation stopped. It contains no game history. Opening an invitation creates no game or save. If the illustrated cover is unavailable, the same settings appear in the generator.
- Share links contain these settings. Each player gets a separate save. For group play, use one screen or compare independent runs. The game has no account system or shared live multiplayer session.
- By default, the tab holds a private token and one server process keeps progress in memory. Closing that tab can lose the token. A process restart erases that progress. The server evicts idle entries after 24 hours and holds up to 512 active games.
- **Remember on this device** starts unchecked. When an operator sets `SAVE_DIR` to a private, writable absolute directory outside the checkout, players can opt in. The browser keeps a bookmark for edition 3 and a separate one for earlier editions. Another remembered game in the same group replaces its bookmark. The server writes an encrypted checkpoint after each accepted move. The same browser on the same origin can resume through restarts. A durable checkpoint lasts up to seven days after its last saved move, subject to a 256-file limit. Keep that directory across releases. A shared link starts a separate new game. **New case** after an ending starts without inheriting the completed game’s save preference.
- The checkpoint includes settings, solved objects, the current room, finds and placements. Scratch notes and unsubmitted choices stay temporary. A browser bookmark is a private credential. Clearing it can lose access. Use **Forget this case** in the menu or **Forget** on the last page to remove a save from the server. No accounts or password recovery are involved.
- A bounded set of authored building blocks produces many combinations. Expect to encounter familiar mechanics again, especially in a long case limited to a single type. The solver checks the formal clues. It cannot guarantee every person will find a puzzle intuitive.

## Hosting and verification

Read the [Debian host runbook](docs/DEBIAN.md) and [Cloudflare Tunnel guide](docs/HOSTING.md) for loopback binding, a non-root service, HTTPS, production upgrades and rollback. Only tested commits on the public `release` branch go to the serving host. The default local command binds to loopback.

[How a story is made](docs/STORIES.md) explains the writing, the seed and what players can discover on each visit. [How the engine works](docs/ENGINE.md) covers the current 100-venue edition, its 108 mechanisms and earlier seed formats. See [release checks](docs/VERIFY-V3.md) for the browser, custody, replay and restart checks.

```sh
node --test tests/*.test.js
node scripts/audit.js --quick
python3 -B tests/replay.py --quick --edition 3
```

Only the last check requires Python. The full browser suite has separate development-only prerequisites. The game server never serves the engine, tests or reports. For an optional phone demo using Playwright and Chromium, run `python3 -B tests/demo.py`. The script starts an isolated server and plays the original theatre case using only the visible controls. Use `CAPTURES=shots python3 -B tests/demo.py` to keep the pictures. The demo contains spoilers for `JUNE`.

The game content and SVG artwork are original to this project. The local font files for Fraunces, DM Sans and Caveat are distributed with their SIL Open Font License notices in [public/fonts](public/fonts/).

## Working from the download

Extract the whole ZIP to a local folder. The game and its documentation are under `puzzle-machine/`. The separate `history/` folder is an optional offline Git backup. The project’s public repository has its own commit IDs. Compare the Git trees to check that their files match. The game service exposes only the public assets and its game routes.

To create a new working Git checkout from the history, run this from the extraction directory. No network connection is required.

```sh
git clone history/puzzle-machine.bundle puzzle-machine-git
cd puzzle-machine-git
node server.js
```

To make another ZIP from a clean checkout on `main`, use `python3 scripts/bundle.py ../my-copy.zip`. The archive includes the committed source and Git history. A release ZIP also contains the verification results in `proof/`. It omits local settings, installed test tools and credentials.

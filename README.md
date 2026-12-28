# The Puzzle Machine

Pick the kinds of puzzles you enjoy and generate a family mystery. Search the staff lockers of a seaside theatre, mend torn postcards in a prop store or follow a trail through a station. The building, history, evidence and puzzle dependencies are generated together. You can play at your own pace and share the same investigation with someone else.

## Run it locally

Use **Node.js 24**. The game has no npm dependencies, build step, database, remote assets, API key or model calls.

```sh
cd puzzle-machine
node server.js
```

Open [the game](http://127.0.0.1:3000/) in a current browser with JavaScript enabled. Start at the web address printed by the server. Opening `public/index.html` directly cannot reach the game service. Press Ctrl+C to stop. To change the port in a Linux shell, use `PORT=3100 node server.js`.

## Play

1. The home screen starts with **no categories selected**. Pick at least one of Keys & locks, Hidden objects, Torn papers, Deduction, Floor plans, Mechanisms, Ciphers and Numbers. Only selected categories appear. Ciphers and arithmetic are optional.
2. Choose Gentle, Classic or Expert. Short, Standard and Long start at 3, 6 and 10 puzzles. A shorter case grows to fit all your choices. Leave the seed blank for a fresh case. The seed picks from 100 places unless you choose a location. Click **Generate mystery**.
3. Tap an object in the room or select it from the list. Use **Rooms**, **Bag** and **Journal** to explore, inspect your finds and reread dated entries. A loose find can be examined again. There is no timer.
4. Ask for a **Hint** only when you want one. Each nudge is optional, and the final reveal needs confirmation. Tap a choice again to remove it. Music starts only when you press Play.
5. Use **Share** to copy a fresh-start link. **Resume** on this browser opens the latest save while the server still has it.

For a first case on the default local port, open [On Loan](http://127.0.0.1:3000/?v=2&seed=9055C704B6&kinds=keys.maps.order&level=classic&length=regular) and press **Generate mystery**. [The Little Brass Bird](http://127.0.0.1:3000/?v=1&seed=JUNE&kinds=keys.objects.paper.logic.maps.order&level=classic&length=regular) still opens its original first-edition layout.

Use touch, a mouse or the keyboard. Tab and Shift+Tab move focus. Space and Enter activate controls. Arrow keys change radio choices. Escape dismisses a dialog. In a room, **M** opens the map, **B** the bag and **J** the journal. Shape descriptions are available on illustrated key and paper puzzles. Motion respects the browser’s reduced-motion setting.

## Saves and sharing

- The seed, selected types, length, difficulty, edition and optional location determine a case. A seed is 1–32 letters, digits, underscores or dashes. Letter case and selection order do not matter. Keep the same game version to reproduce a case.
- Share links contain these settings. Each player gets a separate save. For group play, use one screen or compare independent runs. The game has no account system or shared live multiplayer session.
- By default, the tab holds a private token and one server process keeps progress in memory. Closing that tab can lose the token. A process restart erases that progress. The server evicts idle entries after 24 hours and holds up to 512 active games.
- **Remember on this device** starts unchecked. When an operator sets `SAVE_DIR` to a private, writable absolute directory outside the checkout, players can opt in. The browser keeps one local bookmark and the server writes an encrypted checkpoint after each accepted move. The same browser on the same origin can resume through restarts. A durable checkpoint lasts up to seven days after its last saved move, subject to a 256-file limit. Keep that directory across releases. A shared link starts a separate new game.
- The checkpoint includes settings, solved objects, the current room, finds and placements. Scratch notes and unsubmitted choices stay temporary. A browser bookmark is a private credential. Clearing it can lose access. Use **Forget this case** in the menu or **Forget** on the last page to remove a save from the server. No accounts or password recovery are involved.
- A bounded set of authored building blocks produces many combinations. Expect to encounter familiar mechanics again, especially in a long case limited to a single type. The solver checks the formal clues. It cannot guarantee every person will find a puzzle intuitive.

## Hosting and verification

Read the [Debian host runbook](docs/DEBIAN.md) and [Cloudflare Tunnel guide](docs/HOSTING.md) for loopback binding, a non-root service, HTTPS, production upgrades and rollback. Only tested commits on the public `release` branch go to the serving host. The default local command binds to loopback.

[How the engine works](docs/ENGINE.md) covers the current 100-venue edition, 49 mechanisms, eight story families and the original seed format. See [release checks](docs/VERIFY-V2.md) for the browser, custody, replay and restart checks.

```sh
node --test tests/*.test.js
node scripts/audit.js --quick
python3 -B tests/replay.py --quick --edition 2
```

Only the last check requires Python. The full browser suite has separate development-only prerequisites. The game server never serves the engine, tests or reports. The optional worked browser example contains spoilers for `JUNE`.

The game content and SVG artwork are original to this project. The local font files for Fraunces, DM Sans and Caveat are distributed with their SIL Open Font License notices in [public/fonts](public/fonts/).

## Working from the download

Extract the whole ZIP to a local folder. The game and its documentation are under `puzzle-machine/`. The separate `history/` folder is an optional offline Git backup. The project’s public repository has its own commit IDs. Compare the Git trees to check that their files match. The game service exposes only the public assets and its game routes.

To create a new working Git checkout from the history, run this from the extraction directory. No network connection is required.

```sh
git clone history/puzzle-machine.bundle puzzle-machine-git
cd puzzle-machine-git
node server.js
```

To make another ZIP from a clean checkout on `main`, use `python3 scripts/bundle.py ../my-copy.zip`. The archive includes the committed source, test results and Git history. It omits local settings, installed test tools and credentials.

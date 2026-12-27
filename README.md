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
2. Choose Gentle, Classic or Expert. Short, Standard and Long start at 3, 6 and 10 puzzles. A shorter case grows to fit all your choices. Leave the seed blank for a fresh case, then click **Generate mystery**.
3. Inspect a marker in the illustration or choose the matching list item. Travel with **Rooms**, look at finds in **Bag**, and check dated records in **Journal**. Evidence follows you to the right object. There are no time limits or lost items.
4. **Hint** in a room points to a lead. Each object has three more specific hints. Tap an option again to undo a choice. You can leave a puzzle, explore and come back. Recover the missing item or complete the return to close the case.
5. Use **Share** to copy a fresh-start link. **Resume** on this browser opens the latest save while the server still has it.

For a first case, try [The Little Brass Bird](http://127.0.0.1:3000/?v=1&seed=JUNE&kinds=keys.objects.paper.logic.maps.order&level=classic&length=regular). With the server on another port or domain, choose the first six categories, Classic, Standard and seed `JUNE`. The link fills in those settings. Press **Generate mystery** to play.

Use touch, a mouse or the keyboard. Tab and Shift+Tab move focus. Space and Enter activate controls. Arrow keys change radio choices. Escape dismisses a dialog. In a room, **M** opens the map, **B** the bag and **J** the journal. Shape descriptions are available on illustrated key and paper puzzles. Motion respects the browser’s reduced-motion setting.

## Saves and sharing

- The seed, selected types, length, difficulty and edition determine a case. A seed is 1–32 letters, digits, underscores or dashes. Letter case and selection order do not matter. Keep the same game version to reproduce a case.
- Share links contain these settings. Each player gets a separate save. For group play, use one screen or compare independent runs. The game has no account system or shared live multiplayer session.
- Progress lives in one server process. This browser remembers the latest save token. Solved steps, travel, inventory, hints and mistakes persist within that save. Unsubmitted puzzle moves and scratch notes are temporary. A restart, 24 hours of inactivity or eviction from the 512 most recently active saves ends a save. A seed link still starts the same case over.
- A bounded set of authored building blocks produces many combinations. Expect to encounter familiar mechanics again, especially in a long case limited to a single type. The solver checks the formal clues. It cannot guarantee every person will find a puzzle intuitive.

## Hosting and verification

[Hosting with Cloudflare Tunnel](docs/HOSTING.md) covers a future domain, a small Linux VPS, outbound-only tunnel, HTTPS, systemd, optional family access controls and rollback. The default local command binds only to loopback.

[How the engine works](docs/ENGINE.md) describes the four histories, 32 ordinary puzzle modes across eight categories, the four extra deduction finales, state search, hints and request limits. [Verification and measurements](docs/VERIFICATION.md) explains the seed audit, independent player, browser checks and one-core benchmark.

```sh
node --test tests/*.test.js
node scripts/audit.js --quick
python3 tests/replay.py --quick
```

Only the last check requires Python. The full browser suite has separate development-only prerequisites. The game server never serves the engine, tests or reports. The optional worked browser example contains spoilers for `JUNE`.

The game content and SVG artwork are original to this project. The local font files for Fraunces, DM Sans and Caveat are distributed with their SIL Open Font License notices in [public/fonts](public/fonts/).

## Working from the download

Extract the whole ZIP to a local folder. The game and its documentation are under `puzzle-machine/`. The separate `history/` folder is an optional offline copy of the private Git history. Keep it and the source private. The game service exposes only the public assets and its game routes.

To create a new working Git checkout from the history, run this from the extraction directory. No network connection is required.

```sh
git clone history/puzzle-machine.bundle puzzle-machine-git
cd puzzle-machine-git
node server.js
```

To make another ZIP from a clean checkout on `main`, use `python3 scripts/bundle.py ../my-copy.zip`. The archive includes the committed source, test results and Git history. It omits local settings, installed test tools and credentials.

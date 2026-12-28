# How a case is made

## The current edition

Edition 2 uses `engine/second/case.js`, the 100 buildings in the catalog and an optional location in the share link. Each building has local rooms, occupations, display, material, mishap and occasion. Four paperwork stories can end with the last selected mechanism. With Deduction selected, four other stories end by resolving who or what belongs on a record.

1. `building.js` places the rooms with connected doors, accessible stairs and real delivery paths. `history.js` runs the staff roster, walks, deliveries and the filing round. Only one route carries the original. Other branches carry copies or independent checking slips.
2. `handling.js` assigns a physical function to each fitting before the puzzle is furnished. The mechanism, the part kept by the sender, the receiving clerk’s entry and the opened contents share a description of the fitting. After the workshop builds the evidence, the receiver signs a return for each incoming delivery. Its reverse shows the dispatch and filing times. The name of the receiving room stays off the carried side. Separate original and checking copies can converge at a single desk.
3. `inspect-transfers.js` reconstructs custody using the trips, checks the time and kind of every return and verifies the document is at the last fitting. For mailbag pockets the old collection round follows the actual doors. The audit walks the recorded route forward, independently of its construction. The mailbag tag and the current courier's delivery record describe different journeys.
4. `quiet.js` projects only what the player can examine. Together `solve.js` and `second/read.js` independently derive legal solutions from the mechanics and evidence. The Python browser player uses separately implemented readers. Only after recovery can a player unfold the complete file with the route, times and signatures.

The checking rules detect mismatched records and impossible travel. They cannot prove that a line of dialogue sounds natural. Each station uses an authored physical recipe. The generator varies the cast, incident, layout, itinerary, mechanism, evidence, objects and combination of receipts. Players can meet familiar equipment again. No model runs during play.

## The first edition and shared rules

A share link contains the edition, seed, difficulty, length and selected category IDs. The server validates the settings, uppercases the seed and orders category IDs consistently. A blank seed causes the server to choose five random bytes and print them as ten hex characters. The deterministic 32-bit simulation stream is separate from the operating system randomness used for session credentials. Two different seeds can in principle lead to the same world.

One case has three to ten stations. Each category appears at least once. The remaining slots are drawn in independently shuffled passes through the selection. Within a category, all four ordinary puzzle modes are drawn before a mode repeats, with the final deduction replacing a regular logic slot when applicable. Gentle, Classic and Expert change things such as the number of staff, decoys, simultaneous constraints, damaged edges and scope for branching. A selection longer than the requested length extends it.

1. `engine/history.js` and `engine/story.js` cast the venue, jobs, people, keepsake, occasion, incident and date. The separate narrative stream lets an event affect the story without drawing another floor plan.
2. `engine/layout.js` grows a partial order of tasks. Each new task can begin a line of inquiry, extend one, branch from a previous one or join two independent lines. The algorithm reserves enough remaining tasks to bring the open branches together. One to three stations occupy each room, with space for loose finds. A connected grid plan has real shared doors and optional loops. Some rooms require staff passes.
3. The simulation runs in chronological order **before** the puzzles are built. It assigns the people to distinct posts at each timestamp, determines who was present, and moves the relevant parcel, tin, original or return paperwork through the actual doorway graph. The trace stores before/after state, custodian, status, wrapping, route, event time and observations. An intermediate stop may inspect the item or divert it. The loan story moves the return documents while the treasure stays on display. The anniversary story uses an earlier archive date.
4. The puzzle workshops derive props from the trace, floor, cast and physical constraints. An alibi uses the person on duty. An assembled message reproduces the journal quotation. The porter route follows the current building. A clock slip uses the actual filing time. Some puzzles operate a piece of furniture or reconstruct its contents. These have independent local mechanics, such as fitted keys or linked bolts.
5. `engine/props.js` splits the evidence at fact boundaries over incoming dependencies. A fact may be attached to the object, left in another room or held inside an earlier find. A pass is another state transition. Open surfaces can be investigated in different orders. Evidence and passes are never destroyed.
6. When Deduction is selected, `engine/verdict.js` files dated exhibits with earlier entries, including every direct parent of the last puzzle. They form a parcel relabelling chain, witness-to-roster intersection, conservation case comparison or sequence of drawer exchanges. A player can re-read the same exhibits at the final station. Without Deduction the final station uses one of the selected mechanics. Recovery and the epilogue add no forced puzzle category.

The historical sequence and the order of discovery can differ. The journal always uses the historical order. Players can travel directly to a reachable room. Reachability still requires a connected path through the door graph with the necessary passes.

## What varies in the puzzles

| Selected category | Ordinary modes |
|---|---|
| Keys & locks | Match incomplete key impressions, filter keys by physical marks, return keys to labelled hooks, follow keys nested inside drawers |
| Hidden objects | Inspect a hollow panel, lift a false lining with tools, remove a minimal stack of obstructions, dust and compare brass bookends |
| Torn papers | Join matching tears, read overlapping copies, replace a missing strip, reassemble four quarters with damaged seams |
| Deduction | Assign staff to duty posts, reconcile a mistaken statement, reconstruct a row of coats, compare sign-in and sign-out events |
| Floor plans | Rotate and compare two plans, follow relative turns, intersect two sight lines, trace a route over the current floor |
| Mechanisms | Infer a procedure, move coupled bolts, connect couplers, rotate the pneumatic post into a continuous tube |
| Ciphers | Read an acrostic index, sort a coded telegram, use a reversible window card, operate an alphabet wheel |
| Numbers | Balance a stores ledger, calculate total parcel mass, reconstruct a cart load, reconcile work time with a drifting clock |

Numbers and Ciphers are opt-in. A room coordinate, date, time stamp, key shape or step number can still be printed in another category. This is a finite collection of authored rules, content and artwork. It does not invent new genres at runtime. Familiar mechanics will recur, particularly in long games restricted to one category.

## Independent checks

The constructor stores a proposed answer on the server. The readers in `engine/solve.js` and `engine/second/read.js` are separate from the builders. The solver receives just a public board, including its options and visible evidence. It never sees the seed, proposed answer, state, story trace, generator random stream or hints. It derives valid interpretations and stops at the second. An ambiguous interpretation is rejected even if the ambiguity would yield the same person in a roster.

- The solver tests physical fits, permutations, subsets, occupancy intervals, reversed ledger operations and route continuity. It searches for shorter drawer and unstacking paths. A tube board needs matching ports on both sides of every joint, a continuous path and no loose ends or disconnected loops.
- `engine/validate.js` separately checks chronology, custody, reachable paths, staff identities, exhibits, reconstructions, category equality, required items, grants, location, gate, input type and final outcome. An answer must be unique and agree with the server grader.
- The state search explores every reachable subset of solved stations. For a fixed subset, all issued items are permanent. Travelling between reachable rooms and collecting exposed clues commute with each other. The search therefore closes each subset under those operations and branches over all permitted next solves. It rejects a dead end, blocked room, self-dependency, missing object, cycle, or a final station reachable before all the others. The breadth-first traversal also counts possible solve orders. Walking in circles and repeated wrong attempts do not create extra orders.
- The server checks room, evidence, session revision, input shape and final recovery again on each action. Only one of two concurrent writes using the same revision can succeed. The client receives currently accessible information, unlocked hints and recovered journal entries. Unopened boards and proposed solutions stay on the server.
- `tests/player.js` only consumes JSON over HTTP during the audit. It chooses moves from the public projection, using the validator’s evidence solver for the boards. It has no access to generator state or grading internals.
- `tests/readers.py` implements the rules a second time in Python. It takes a public board and the earned journal. The Python HTTP player and the Playwright browser player use this separate implementation. There is no endpoint for either solver. The worked example in `tests/demo.py` uses only the game controls and printed labels.
- `scripts/navigation.js` compares the subset search with a traversal of the live reducer that keeps the precise room and the collection state of every loose find. It walks through one doorway at a time and verifies that every reachable state has a path to the conclusion.

The proof assumes non-consumable items and reversible travel. If a future mechanic consumes a key or locks a door behind the player, the subset search must include those extra states. The validator checks formal evidence, not whether a human enjoys a case or finds every sentence convincing. Guessing a choice is possible. Successful guesses do not bypass inventory or the final gate.

## Work and request bounds

| Resource | Bound |
|---|---|
| Candidate worlds | Up to 5 per request |
| Attempts per board | Up to 8 per station and candidate |
| Station and room counts | 3–10 stations, 3–5 rooms on a 3 × 3 grid |
| Subset search | At most 1,024 distinct solved-station masks |
| Sequence search | At most 8 candidates taken up to 6 at a time |
| Set search | At most 256 subsets |
| Rotary grid | At most 9 tiles, 4 orientations each, with boundary and joint pruning |
| Choice maps | At most 25 cells |
| JSON input | 2,048 bytes, POST only with JSON content type |
| HTTP server | 128 simultaneous connections, 256 requests per socket, 16 KiB headers, 8 s header and 12 s request limits |
| In-memory state | 512 games by default, 24 hours idle, oldest accessed evicted first |
| Persistent state | Opt-in, one process, 256 encrypted checkpoints, seven days since last write, 8 KiB each |
| Rate state | Up to 4,096 token buckets |
| All POSTs | 100 burst and 300 per minute per visitor, 450 burst and 3,600 per minute across the service |
| New games | Additional limit of 12 burst and 30/min per visitor, 36 burst and 180/min across the service |

Rate limits smooth ordinary bursts. They do not replace edge protection for a large public audience. Browser storage contains the last game’s random 192-bit bearer token, settings and title. Private browsing may prevent resume. A share URL carries no token. Keep server logs, application headers and local browser profiles private. There is no multiplayer synchronisation. Play together at one screen or compare independent replays.

## Files

- `public/` holds the only browser-delivered code, styles, artwork and fonts. `scripts/scenery.js` regenerates the original coastal landscape with Node. Room SVGs and physical props are drawn locally.
- `server.js` uses Node built-ins and a static-file allowlist. `/healthz` answers a liveness check. `POST /api/start` and `POST /api/play` are the only game routes.
- `tests/` holds offline checks, the HTTP player and Playwright harness. `scripts/` holds the audit, fingerprinting and resource benchmark. None of these tools runs as an API.
- `deploy/` contains systemd templates. [Hosting](HOSTING.md) explains how to use them later.

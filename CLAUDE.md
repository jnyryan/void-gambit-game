# Void Gambit — notes for Claude Code

Isometric space-chess in one standalone HTML page. Two fleets (Azure Coalition = white, Crimson Armada = black), every piece a squadron of ships, every capture a firefight, and checkmate triggers a free-flying 3D "Mayhem" battle. Hand-drawn on Canvas 2D: no libraries, no images, no network.

## Build and test
- `python3 build.py` → `dist/index.html` (the playable file; `dist/` is git-ignored). No dependencies.
- `node tests/perft.js` → chess move-generation correctness (must print 4× ok). `--games 2` also plays AI-vs-AI games.
- `python3 tests/run.py` → browser smoke test (auto battle, checkmate→Mayhem, Mayhem button, no page errors). Needs Playwright. Screenshots in `tests/shots/` (git-ignored).
- After any change: build, run both tests, and look at the screenshots.

`make` lists shortcuts for these (`make setup`, `make test`, `make deploy-dry`).

## Hosting
`game.json` and `cover.svg` at the repo root are read by the games hub deploy script (`make deploy` runs `../games-hub/deploy.sh void-gambit .`), which stamps `version` and `updatedAt`. `build.py` does not copy them. The hub serves all games from one origin: the game stores nothing today, and any browser-storage key added must start with `void-gambit-`.

## How the source fits
`build.py` puts `src/style.css` and the JS into `src/index.html`. JS files are **fragments of one script**, joined in filename order:
- `00-engine.js` — chess rules + AI. Top-level, no DOM, so Node can load it. Keep it DOM-free.
- `10-…` to `90-…` — the game, wrapped by build.py in one closure `(function(){ … })()`. Not modules: they share variables and function names. Function declarations hoist; top-level `const`/`let` that run at load time must come before they're used.

| File | What's in it |
|---|---|
| 10-render.js | canvas, resize, `P(gx,gy,z)` isometric projection, pre-rendered background |
| 20-ships.js | faction colours (`SIDE`), base ship shapes (`SHIP`), default squads (`SQUAD`) |
| 21-ship-designs.js | all alternative ship designs (queens, knights, rooks, kings) and their variant tables |
| 22-ship-choice.js | **which design each piece uses** (`kVariant`, `wqVariant`, `qVariant`, `nVariant`, `rVariant`), `squadOf()`, glyphs, names |
| 30-state.js | game state, event scheduler `at()`, entities, `newGame()` with warp-in |
| 40-flow.js | turns, AI calls, game-end rules, `endGame()` |
| 50-mayhem.js | post-checkmate battle: flight, targeting, damage, last stand, finale; Mayhem button |
| 60-moves.js | move log, move/capture animations, `combat()` loadouts per piece |
| 70-weapons.js | missiles, lasers, lightning (Crescent), rail beam (Eclipse), explosions, background skirmishes |
| 75-sound.js | synthesised WebAudio effects (off by default) |
| 80-update.js | per-frame simulation; particle/effect lists |
| 85-draw.js | board, ships (`drawEnt`/`drawShip`), effects |
| 90-input.js | clicks (play as Azure), buttons, sliders, `window.__vg` test hook |

## Key ideas
- **Coordinates:** world is board tiles `(gx, gy)` with `(0,0)` = a1 corner, plus height `z` in tiles. Ships are polygons in local tile units pointing +x, rotated by heading `h`, projected by `P()`. Draw order: far-to-near by `gx+gy-1.5z`.
- **Two clocks:** `gt` (game time, scaled by the Speed slider, frozen when paused) drives everything; `dt` is real time. Use `at(seconds, fn)` for timed events; they're tagged with `gameId` so stale events from a previous game never fire.
- **Board ↔ visuals:** `S` is the chess position; `sqEnt[64]` maps squares to ship entities. Chess state updates immediately on a move; the animation catches up, and the next turn starts when it finishes.
- **Ship design features** (all optional per ship): `poly`/`hulls`, `thick`, `det` (panels, `stack` raises them), `tur`, `guns` (tracking twin turrets), `bars` (fixed barrels), `eng`, `core`, `arcs` (lightning), `rings` (optionally segmented and rotating), `sails`, `glass`, `blink`, `orbit` (circling escort drones), `aura`, `pal` (hull colour override), `trim` (gold edges).
- **Mayhem:** both sides fight; ships have HP (`HP` table). The winner's flagship is always shielded; the loser's flagship is shielded until its fleet is gone. A 45-second cap forces the end.

## Easy to break
- Renaming or reordering top-level `const`/`let` across files (load-order errors show only in the browser: run `tests/run.py`).
- `window.__vg` in 90-input.js is used by the tests; keep `loadFen`, `setSpeed`, `plies`, `mayhem`, `ents`.
- The engine is copy-make (`makeMove` returns a new state) and the search checks repetition with `posKey` strings. Correct but allocation-heavy; perft must still pass after any engine change.
- Effects lists (`parts` etc.) are capped (~3200 particles); keep caps if adding effects.
- Sound must only start from a click (browser autoplay rules).

## Style and content rules
- Keep the look in `docs/graphics-style.md`: flat-shaded vector ships, additive glow, cyan vs ember on deep navy. Gold trim is reserved for kings (the current flagship doesn't use it).
- All designs are original. Don't copy ships, logos or characters from films, TV or games.
- Output stays one self-contained HTML file that runs offline by double-clicking.
- Family game: action and explosions are fine, nothing gory.

## Known old names in code
- `w`/`b` = Azure/Crimson. `flagship2` is the current king (orbiting escorts). `castleship` = rook, `lancer` = knight, `eclipse` = Azure queen, `crescent` = Crimson queen.
- `SQUAD.N` (interceptor pair), `SQUAD.R` (gunship), `SQUAD.Q` (cruiser group) and `SQUAD.K` (old flagship) are fallbacks only, not shown in normal play.

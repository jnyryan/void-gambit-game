# Void Gambit

Isometric space chess. The Azure Coalition and the Crimson Armada fight it out on a floating board: every piece is a squadron of ships, every capture is a firefight, and checkmate sets off an all-out 3D battle.

One standalone HTML page, drawn by hand on Canvas 2D. No libraries, no images, works offline.

## Play
```
python3 build.py
open dist/index.html      # or double-click it
```
Want to build your own version from scratch? Start with [the original prompt](docs/starting-prompt.md).

- **⟳ Auto battle** — the two AIs play each other; a new game starts after each one ends.
- **♙ Play as Azure** — click a squadron, then a highlighted square (pawns promote to a queen).
- **💥 Mayhem** — skip straight to the end-of-game battle.
- **Speed**, **Chaos** (background skirmishes), **AI think** (time per move), **Glyphs**, **Sound**.

`make` lists the common commands: `make open`, `make serve`, `make test`, `make deploy`.

## Deploy
The game deploys the same way as Suspect Packet, to `https://activeminds.ie/games/void-gambit/`, using the deploy script in the `games-hub` repo (cloned next to this one, or set `HUB=`). `game.json` and `cover.svg` describe it on the hub.
```
make deploy-dry   # show what would be uploaded
make deploy       # build and upload (uses AWS profile `oversay`; override with `AWS_PROFILE=`)
```
If you made your own game from [the original prompt](docs/starting-prompt.md), these steps deploy it too once it has its own `build.py`, `game.json` and `cover.svg`.

## The fleets
| Piece | Ship |
|---|---|
| Pawn | Drone wing (3 drones) |
| Knight | Lancer |
| Bishop | Bomber pair |
| Rook | Castleship |
| Queen | **Eclipse** (Azure, charged rail beam) / **Crescent** (Crimson, lightning) |
| King | Flagship: layered command decks, twin turrets, blinking nav lights, two circling escort drones |

## Develop
- Source is in `src/` (see `CLAUDE.md` for the map); `build.py` joins it into `dist/index.html`.
- `make setup` once, then `make test` runs both tests.
- `node tests/perft.js` checks the chess rules; `python3 tests/run.py` plays it in a real browser (needs Playwright: `pip install playwright && playwright install chromium`).
- [`docs/starting-prompt.md`](docs/starting-prompt.md) is the prompt that started the game.
- `docs/design-notes.md` has the design decisions and an ideas list; `docs/graphics-style.md` describes the visual style.

# Void Gambit — design notes

What the game is, what was decided and why, and what could come next.

## Concept
- Chess on a floating isometric board, set in a space battle. Lightweight, one standalone web page.
- Each piece is a squadron of ships. Captures are short firefights: missiles, lasers, point-defence tracers shooting missiles down, then an explosion.
- "Chaos" adds harmless background skirmishes between nearby enemies for atmosphere.
- Auto battle (AI vs AI) runs continuously; you can also play Azure against the Crimson AI.

## Factions
- **Azure Coalition** (white): cool cyan, light hulls.
- **Crimson Armada** (black): ember red/orange, dark hulls.

## Pieces (current choices)
| Piece | Design | Notes |
|---|---|---|
| Pawn | Drone wing | Three small drones in a V. |
| Knight | Lancer | One fighter with straight wings and glowing wingtip cannons. Replaced the interceptor pair, which looked too like pawns. Knights hop in a high arc. |
| Bishop | Bomber pair | Original design; not revisited yet. |
| Rook | Castleship | Bastion battleship hull with a battlemented fortress on the back deck; tracking twin turrets. Chosen over Bastion, Fortress and two other mashups. |
| Queen (Azure) | Eclipse | Dark disc with heartbeat core, twin rail-spires with ice-blue lightning, four ring segments rotating slowly. Weapon: charged rail beam (slow, heavy). A Twin Spire × Orbital Citadel mashup; the "eye" pupil was removed. |
| Queen (Crimson) | Crescent | Curved claw hull, red lightning between the prongs. Weapon: rapid lightning bolts. |
| King | Flagship (upgraded) | The original flagship, kept by choice and made bigger: two layered decks, twin turrets fore and aft, four engines, blinking nav lights, two full escort drones circling it. No crowns or crosses: those were tried and rejected. |

Every rejected design is still in `src/js/21-ship-designs.js`. To try one, change the variant line in `src/js/22-ship-choice.js`:
- Crimson queen `qVariant`: `crescent`, `hammer`, `lance`, `trident`
- Azure queen `wqVariant`: `eclipse`, `sovereign`, `warden`, `cruiser`, `halo`, `aegis`, `seraph`, `sunsail`, `stormsail`, `tesla`, `ionkite`, `moth`, `crown`, `citadel`, `twinspire`, `prism`, `swan`, `hive`
- Knight `nVariant`: `lancer`, `pair`, `ringwing`, `chevalier`, `raptor`
- Rook `rVariant`: `castleship`, `gunship`, `bastion`, `monitor`, `fortress`, `broadside`, `hammerhead`, `citadelship`, `keep`
- King `kVariant`: `flagship2`, `flagship`, `throne`, `ark`, `sentinel`, `leviathan`, `aegisflag`, `crownflag`

Note: `isEcl`/`isCres` give the two queens their special weapons only when `eclipse`/`crescent` are selected.

## Game flow
1. Warp-in: each squadron drops out of hyperspace a few squares behind its own lines and brakes onto its square, trailing a shrinking streak.
2. Chess: legal moves including castling, en passant and promotion. AI is iterative-deepening alpha-beta with quiescence search, a small random factor for variety, and a bonus for driving a lone king to the edge so games finish.
3. Game ends on checkmate, stalemate, 50-move rule, threefold repetition, insufficient material, or 300 plies ("armistice").
4. On checkmate: **Mayhem**.

## Mayhem (end-of-game battle)
- ~3 s while the loser realises: shields flicker, "break formation", the winners' turrets lock on.
- "NO QUARTER": every ship lifts off into free 3D flight (beyond the board edges, up to ~3.6 tiles high).
- Both sides fight. Autocannon tracers with lead targeting, homing missiles (some shot down), lasers, lightning, rail beams. Ships smoke when damaged and explode when killed.
- The winner's flagship cannot die, so the chess winner always wins the battle. The loser's flagship is shielded until its fleet is gone ("LAST STAND"), then goes up in a reactor breach with a screen-wide flash.
- Survivors circle the board in victory. Typical: 3–6 winning ships survive, 15–20 s at default speed.
- The 💥 Mayhem button starts it mid-game; whoever leads on material wins (coin flip if level). Not scored.

## Ideas not built yet
- Redesign the bishops (last piece on its original design).
- Camera: slow orbit, or zoom to follow each capture; slow-motion kill-cam on big captures.
- Persistent battle damage: scorch marks where ships died, wrecks drifting off the board.
- Commentary lines ("Bombers inbound on e5", "PD saturated") from what the AI is evaluating.
- AI personalities for auto mode (aggressive Crimson, defensive Azure).
- Explosion light colouring nearby ships; a bloom pass.
- Performance: object pooling for effects, cached glow sprites, make/unmake moves in the engine (instead of copying the board), which would also let the AI search deeper.
- Optional: own sprites instead of drawn shapes (canvas can draw images; keep them as separate files or embed as data URIs).
- Optional engine swap: PixiJS would keep the same look with GPU-accelerated glow and far more particles.

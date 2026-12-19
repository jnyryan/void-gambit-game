# Graphics style brief — "Void Gambit" look

Use this visual style. It is pure HTML5 Canvas 2D in a single standalone .html file: no WebGL, no Three.js, no libraries, no image files. Everything is drawn procedurally each frame with requestAnimationFrame.

## Projection and world
- Isometric 2:1-ish diamond projection of a flat board plane plus height. World coords (gx, gy, z) in tile units → screen: `sx = cx + (gx - gy) * hw`, `sy = cy - (gx + gy) * hh - z * hw`, with `hh ≈ 0.55 * hw`. Size `hw` from the viewport so the scene fits; cap devicePixelRatio at 2.
- Painter's algorithm: sort objects far-to-near by `(gx + gy) - z * 1.5`.
- The board is a floating slab: a diamond of translucent tiles with a thin front edge (two side faces in darker navy), a glowing cyan outline (shadowBlur ~14), dim edge labels, and small running lights along the slab edge that chase in sequence.
- Tiles are semi-transparent navy (dark ≈ rgba(9,17,38,.88), light ≈ rgba(38,66,112,.82)) with faint cyan grid lines (rgba(110,200,255,.16)). A soft brighter scan band sweeps diagonally across the board. Highlights are amber (last move), cyan (selection) and red pulsing (danger).

## Background (pre-render once per resize to an offscreen canvas)
- Vertical gradient #03040d → #070b1c, a few large additive radial nebula blobs (purple, blue, crimson, teal at 12–22% alpha), a scatter of 1–2px stars, and a shaded planet with a thin tilted ring and a rim highlight.
- Each frame: twinkle ~60 extra stars, and occasionally flash small distant explosions near the horizon.

## Ships and objects ("flat-shaded vector models")
- Every craft is a top-down polygon silhouette defined in local tile units (pointing +x), rotated by its heading in the board plane, then projected, so it lies flat in isometric perspective.
- Fake thickness: draw the same polygon offset ~0.045–0.1 units lower in a dark hull colour, then the top face with a linear gradient (light at the nose → dark at the tail) and a 1px bright edge stroke.
- Detail layers on top: darker inset panels (optionally stacked in steps for height), small circular turrets with barrels that rotate to track targets, a dark spine line, a glowing cockpit dot.
- Engines: additive radial gradients (white centre → faction colour → transparent) that flicker and grow when moving, plus fading particle trails.
- Optional features: thick-stroked gun barrels, flat rings (even-odd filled donuts, optionally split into rotating segments), translucent additive "sails" or glass panels, pulsing glow cores, blinking strobe lights, jagged lightning arcs redrawn every frame, small escort ships orbiting a larger one.
- Each object floats ~0.3 tiles above the board with a gentle sine bob, a soft dark elliptical shadow on the board (shrinking and fading with altitude), and a faint coloured light pool under it. High-flying objects get a dashed vertical altitude line down to their shadow.
- Floating holographic labels (Unicode glyphs) can hover above objects in the faction tint with a dark outline.

## Colour and factions
- Two factions on a dark navy/space base:
  - Cool side: hull #bcd3ea / #3b5372, edges #8ff0ff, glow rgb(71,200,255), engines rgb(111,224,255).
  - Hot side: hull #5a2a2c / #1d0b0d, edges #ff7650, glow rgb(255,90,50), engines rgb(255,170,60).
- Gold trim rgb(255,210,110) only for the most important unit.
- Light-emitting things always use `globalCompositeOperation = 'lighter'` so overlaps bloom toward white; solid hulls use normal blending.

## Effects (all additive, all particle-based, all in world space)
- Missiles: bright head with additive glow, curved quadratic-bezier flight that re-homes on moving targets, grey smoke-puff trail plus a coloured spark trail.
- Lasers/beams: a wide faint coloured line plus a thin white core, fading over ~0.1–0.5 s; a "charged" variant draws sparks in toward the muzzle first.
- Tracers: short bright streaks drawn from position back along velocity.
- Explosions: layered white + faction-coloured radial flashes, an expanding elliptical shockwave ring at the blast's height, fast spark streaks with drag, glowing embers, dark smoke puffs, and tumbling debris chunks with gravity that bounce on the board. Screen shake proportional to size; the biggest blasts add a brief full-screen white-out.
- Shields: soft additive elliptical bubbles that flash on hit and decay.
- Warp-in: objects decelerate from a few tiles back, each trailing a streak attached to it that shrinks as it brakes, ending in a flash and ring.
- Cap particles at ~3000 and remove dead ones each frame.

## UI
- Monospace font (ui-monospace / Menlo / Consolas), light blue-white text with a cyan text-shadow glow on the title, wide letter-spacing.
- HUD panels: translucent navy rgba(6,14,32,.62), 1px cyan border at 22% alpha, 8px radius, slight backdrop blur.
- Buttons: dark navy fill, thin cyan border; the active state adds a cyan glow.
- Big centred banner text (wide letter-spacing, glowing in the faction colour) that fades in and out for key events.

## Overall feel
Clean, crisp vector shapes on deep space, with all the drama coming from additive light: glows, beams, sparks and bloom. Readable at a glance, busy with background effects, lightweight (a single ~60–80 KB file), and smooth at 60 fps.

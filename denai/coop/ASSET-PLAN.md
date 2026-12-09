# DENAI Co-op: bringing it onto the new game's look (research and plan, 9 Dec 2026)

## What the owner saw

`/denai/coop/` still looks like the old Add Math Solo game, not like `/denai/game/`. That is correct: co-op was built
(M1–M3B, Nov 2026) on the Solo engine and was never moved when the new game arrived.

## Findings

| Area | Co-op today | New game (`/denai/game/`) |
|---|---|---|
| Tiles | Kenney **Pixel Platformer** 18 px, drawn ×3 (54 px grid), plus the Farm pack in 2-2 | Kenney **New Platformer Pack**, Double set drawn at 64 px |
| Characters | Pixel Platformer aliens, 24 px ×2.5, pixelated (P1 green, P2 pink) | New Platformer Pack characters (5), the one equipped in Kedai |
| Background | Pixel Platformer background tiles | `background_clouds`, `background_fade_trees` |
| FX / sound | none | Particle Pack dust, sparks and stars; Kenney sfx |
| UI shell | `tokens.css` + `components.css` dark bar (`#22262F`), Nunito | Ekspedisi theme (`v8-ekspedisi.css`): paper, ink outlines, Bitter / Kalam |
| Physics | old Solo MOTION: speed 280, jump 520, gravity 1400, maxFall 850, body 28×60 | run 230, jumpV 690, gRise 1750 / gFall 2500, maxFall 780 |
| Maths | Add Math T4 (function composition in 1-2, quadratics in 2-2) | Form 1 zones (integers, FSTB, GSTK, ratio, equations) |
| Code it borrows | Phaser, MOTION, maps and maths from `/app/addmath/denai/…` | its own `vendor/`, `src/`, `assets/` |

The point that decides the plan: **the server checks movement.** `workers/denai-coop/src/movement.js` validates every
MOVE against the old MOTION numbers and the level geometry (54 px grid, imported from the co-op map files). So:

- Changing **only the art** (tiles, characters, background, UI) needs **no server change**, as long as the geometry and
  body size stay the same. Every tile is drawn through one helper (`this.tile(frame, x, y)` in `l12.js`, `l22.js`,
  `hub.js`), so the swap is a frame-mapping table plus a scale change (64 px art at 54 px).
- Changing the **feel** (new game's physics, dash, blaster) or the **maths** (Form 1 zones) means new level data
  and new movement limits on the server. That is a rebuild, not a reskin.

## Options

**A. Reskin (recommended first step).** Same levels, same maths, same server.
1. Load `new-platformer-pack` atlases from `/denai/game/assets/` and map each old frame index (ground, ladder, water,
   pier, crate, flag, coin, gem, bridge) to a New Platformer Pack frame name; draw at 54 px.
2. Characters: P1 uses the Kedai character equipped on that device (`denai.shop.v1`), P2 likewise on theirs; fall back
   to green / pink. Same 28×60 body, so nothing changes for the server. Add the walk / jump / idle frames the new game
   uses.
3. Background clouds + fade trees; Particle Pack dust on landing; the same sfx.
4. Lobby, HUD and dialogs: move `shell.css` onto the Ekspedisi theme (paper card, ink outline, contour backdrop,
   Bitter headings), matching the game's title card. Theme colour `#ffffff`.
5. Stop loading Phaser from `/app/addmath/denai/vendor/`; use the game's copy.

Size: about 1–2 working sessions. Risk: low (the server and protocol are untouched). Tests: the existing co-op
two-browser e2e plus new screenshots.

**B. Rebuild co-op inside the new game.** A "Main berdua" mode in `/denai/game/` that reuses `zones.js`, the new
player and the Form 1 content: e.g. two zone-style stations where each player holds half of a question.
Needs: server MOTION updated to the new physics (including dash and variable gravity), new level geometry exported
to the Worker, new co-op rules per station, energy rules for two players (does co-op drain both bars?), and new e2e
tests. Size: several sessions; protocol can stay v2.

**C. Both, in order (recommended).** Do A now so co-op stops looking like a different product. Design B together with
the next zones, once the owner picks which Form 1 topics suit two-player puzzles.

## Questions for the owner

1. Keep co-op on Add Math T4 (its current levels), or should it follow the main game's Form 1 zones (option B)?
2. Should co-op use energy? Today it does not.
3. Should the Kedai character appear in co-op (option A, step 2)?

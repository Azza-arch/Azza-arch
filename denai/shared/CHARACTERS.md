# DENAI cast: production sprite specification

**Status (Dec 2026): approved for development, no final art yet.** Chill Boy (Segel2D, free version) stays the Solo character, and the Kenney green and pink characters stay the Co-op players, until real sprite sheets for the new cast exist and pass the tests below. The silhouette studies in the Phase 2 direction are proportion tests, not art. Do not trace them into final sprites.

## Cast

| Character | Role | Accent | Silhouette key | Personality |
|---|---|---|---|---|
| **Ara**, a young surveyor | Solo protagonist · Co-op P1 | Pucuk green `#1F7A4A` (keeps today's P1 green) | Wide-brim hat + red/white ranging pole (tongkat ukur) | Careful, curious, dry humour |
| **Bayu**, the supply carrier | Co-op P2 | Bunga Raya `#B83A5E` (keeps today's P2 pink) | Broad body + large rattan backpack, headband | Brave, quick, honest |
| **Kancil**, the mouse-deer | Guide: hints, Hub feedback, marketing | none (natural brown) | Small deer, tall ears, thin legs | Clever, calm, never the player |

## Sprite rules (all characters)

- Source frame **20 × 32 px**, drawn at **×3** (60 × 96) with nearest-neighbour filtering. Kancil may use 24 × 20.
- **1-px outline `#2B1D14`**, the same weight as Kenney's outline. Flat shading plus one shadow tone, light from the top left.
- At most **12 colours** per sprite, with **one** accent colour per character.
- The character must be recognisable from its **black silhouette alone at 24 px** tall.
- Animations (frames): **idle 4 · run 6 · jump 2 · fall 1 · think 2 · cheer 4**. Feet on the bottom row of every frame, with a fixed foot anchor.
- Deliver as one horizontal strip per animation (PNG, transparent), named `ara-idle.png`, `ara-run.png`, and so on, plus the source file.

## Integration (already built)

- Solo: `app/addmath/denai/src/v14/core/characters.js` is the registry; `core/player.js` draws whatever `soloCharacter()` returns. An entry is only chosen when `ready: true`; otherwise Chill Boy is used. Physics is untouched: the body stays 28 × 60 for every character, and only the drawn sprite changes. Saves do not store the character, so no save migration is needed.
- Co-op: `denai/coop/common/characters.js` (`CHARACTERS`, `SEAT_CHARACTER`) already maps seat → character; add Ara and Bayu as entries and switch `SEAT_CHARACTER` only after the tests pass.

## Acceptance before switching

1. All 10 Solo playthrough suites pass with the new character (`tests/l1…l3-playthrough.cjs`, `w2-l1…l3-playthrough.cjs`, `w3-playthrough.cjs`).
2. Hitbox unchanged (28 × 60) and the sprite's feet line up with the body bottom on flat ground, slopes, ladders and one-way decks.
3. Facing (mirror), idle/run/jump/fall switching and reduced motion (static idle frame) all behave correctly.
4. Co-op e2e suites (`workers/denai-coop/tests/e2e-m2/m3a/m3b.mjs`) pass, and P1/P2 remain distinguishable by shape and accent, not colour alone (seat labels stay).
5. Credits updated (Tentang FAQ, Hub footer).

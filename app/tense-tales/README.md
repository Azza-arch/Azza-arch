# Tense Tales

A visual English grammar game where players read a 4-picture story and build
grammatically correct sentences in Present, Past, and Future tense.

Story 1, "The Fallen Books", is the **Time Machine**: the player picks what
happened, picks the verb that fits the dial, and the cast acts it out. Wrong
verbs jam the dial and rewind the scene. Turning the dial from Yesterday to
Every day replays the story in the other tense. Stories 2 to 5 still use the
older "Order the Story" screen until they are moved over.

## Running locally

This is a static site with no build step. Serve the folder with any static
file server and open it in a browser, for example:

```
npx serve .
```

or, from the repo root with PHP already available (Laragon):

```
php -S localhost:8000 -t app/tense-tales
```

Then visit `http://localhost:8000`.

## Folder structure

```
tense-tales/
├── index.html          Entry point, loads Phaser + game scripts
├── src/
│   ├── main.js          Boots the Phaser.Game instance
│   ├── config.js         Phaser game config (size, scale, scene list)
│   ├── scenes/
│   │   ├── BootScene.js   Loading screen, loads assets, hands off to Menu
│   │   ├── MenuScene.js   Title, subtitle, Play button
│   │   └── GameScene.js   Placeholder gameplay screen
│   ├── data/
│   │   └── asset-manifest.js  List of assets to load (keys + paths)
│   ├── components/       Reusable UI pieces (empty for now)
│   └── utils/            Shared helpers (empty for now)
├── assets/
│   ├── characters/
│   ├── backgrounds/
│   ├── objects/
│   ├── ui/
│   └── audio/
└── styles/
    └── main.css          Page-level layout (canvas centering, no scroll)
```

## Time Machine files

| File | Job |
|---|---|
| `src/data/beats.js` | Choices, wrong answers and hints. Right answers come from the grammar engine |
| `src/stage/timeline.js` | Clock and tweens (no Phaser) |
| `src/stage/poses.js` | Poses, faces, walking and springs, as numbers |
| `src/stage/rig.js` | Draws a jointed character from those numbers |
| `src/stage/actor.js` | Scenery, actors, books, light, rewind, film stills |
| `src/stage/fallenBooks.js` | Choreography for story 1 |
| `src/stage/timeDial.js`, `sfx.js` | The dial and the sounds |
| `src/pages/storyPage.js` | The flow of a story |

## Tests

```
for t in tests/*.test.js; do node $t; done
node tests/browser/time-machine.js        # needs Playwright
node tests/browser/motion.js              # needs Playwright
node tests/browser/story-order-ending.js  # needs Playwright and Phaser
```

## Adding assets

1. Drop the file into the matching `assets/` subfolder.
2. Register it in `src/data/asset-manifest.js` under `images`,
   `spritesheets`, or `audio` with a `key` and `path`.
3. `BootScene` loads everything in the manifest automatically — no scene
   code needs to change.

## QA status

**Mobile responsive layout requires manual browser/device verification before release.**

`story-prototypes.html` (Phase 1.8) viewport verification status:

| Width | Status |
|---|---|
| 1440px | Visually verified |
| 768px | Not visually verified in this session |
| 375px | Not visually verified in this session |

The CSS itself is written responsively (percentage-based grid, a `max-width: 420px`
stacking rule), but this session's browser-automation resize tool did not actually
change the rendered viewport (confirmed via `window.innerWidth`), so 768px/375px were
never truly rendered and checked — only assumed from the CSS. Do not treat those two
as confirmed until someone checks them in a real browser or device.

## Deployment

Intended to be deployed as a static subpath at:

```
https://haziqbuilds.com/app/tense-tales
```

No backend, database, or login is required for this phase.

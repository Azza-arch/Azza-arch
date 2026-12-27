# Tense Tales

An English grammar game for Past, Present and Future Simple. Each of the six stories
is a short film with its verbs missing: the player picks what happened, picks
the verb that fits the dial, and Aina and Amir act it out. Wrong verbs jam the
dial and rewind the scene. Turning the dial to Every day and then Tomorrow
plays the story again in the other two times. "Build the Sentence" and "Practice" use the same
stage for their pictures.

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

## Files

`index.html` lists every script that is loaded. There is no framework.

| File | Job |
|---|---|
| `src/data/beats.js` | Choices, wrong answers and hints. Right answers come from the grammar engine |
| `src/data/times.js` | The three times: labels, order, reasons |
| `src/stage/life.js` | Living backgrounds: wind, birds, visitors |
| `src/stage/timeline.js` | Clock and tweens |
| `src/stage/poses.js`, `rig.js` | Poses, faces, walking and springs as numbers, and the character drawn from them |
| `src/stage/props.js`, `sets.js` | Things to hold, and places, all drawn in code |
| `src/stage/actor.js` | The stage: actors, props, light, rewind, film stills |
| `src/stage/acting.js` | Acting every story shares: puzzled, running down, shrugging |
| `src/stage/fallenBooks.js`, `readingTree.js`, `newPhone.js`, `gettingReady.js`, `homework.js`, `cooking.js` | Choreography, one file per story |
| `src/stage/still.js` | Pictures for the other screens, taken from the stage |
| `src/stage/timeDial.js`, `sfx.js` | The dial and the sounds |
| `src/pages/storyPage.js` | The flow of a story |
| `src/pages/appFlow.js`, `wordOrderPage.js`, `practicePage.js` | The other screens |

### Kept but no longer loaded

The earlier Phaser version stays in the repo and is not loaded by `index.html`:
`src/scenes/`, `src/components/`, `src/config.js`, `src/pages/storyOrderPage.js`,
`src/pages/sceneAuditPage.js`, the scene helpers in `src/utils/`, the
`legacy-*` files, and the vendor art in `assets/vendor/`. The unit tests still
cover some of it.

## Adding a story

1. Add its panels to `src/data/stories.js` and its beats to `src/data/beats.js`.
2. Write a choreography file with `setups`, `acts` and `tooEarly`, and register
   it in `TenseTales.stage.stories` with a set and its props.
3. Run the tests. `motion.js` reports anything that jumps or floats.

## Tests

```
for t in tests/*.test.js; do node $t; done
node tests/browser/time-machine.js   # needs Playwright; add 1 to 6 for one story
node tests/browser/motion.js         # needs Playwright; add a story id for one story
node tests/browser/screens.js        # needs Playwright
```

Checked in Chromium at 360, 390 and 1280 px. Not yet checked on a real phone.

## Deployment

Intended to be deployed as a static subpath at:

```
https://haziqbuilds.com/app/tense-tales
```

No backend, database, or login is required for this phase.

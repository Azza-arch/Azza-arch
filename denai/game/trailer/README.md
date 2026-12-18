# DENAI · Ekspedisi Berdua: trailer

How the trailer is made (plan and research: `../TRAILER-PLAN.md`). Every shot is **real two-player play** on the real
co-op server: no mock-ups, no generated images. The only things added in the edit are the text cards, the captions, the
music, a splash, whooshes and star chimes.

| File | What it does |
|---|---|
| `lib.cjs` | Two real Chromium pages: P1 on a laptop (1080p) and P2 on a phone (with touch controls). The machine here renders only about 17 fps, so each page runs in **slow motion**: its clock runs at `K` × real time. A take films the page with the DevTools screencast and maps every frame back to game time: smooth 60 fps footage. The game's own sound calls are logged with their time. |
| `worker-warp.mjs` | The real co-op server (`workers/denai-coop`) on the same slowed clock, so its timing rules (lever windows, seesaw landings, crate pushes) hold. For filming only, never deployed. |
| `scenes.cjs` | The 14 takes (with `dunia`: the whole island zoomed out, then the game camera pushes in to door 1 and the two walk in) of the storyboard, scripted with real keyboard input (positions set between takes with the debug "place" endpoint). |
| `clip.py` | A take's frames → a constant 60 fps clip. |
| `sheet.py` | A contact sheet of a take, for checking it. |
| `cards.html`, `render-cards.cjs` | The text cards (Baloo 2, DENAI colours), drawn frame by frame as transparent PNGs. |
| `music.py` | The original music (124 BPM; the twist: a dead stop at bar 29, then a boss theme in A minor; synthesised in code, so no licence is needed), arranged on the trailer's bars. |
| `reels.cjs` | The takes of the vertical reels of 22–26 Dec (`denai/SKRIP-KLIP-21-27-DIS.md`): both players on laptops with a 720×640 window, one level per reel. |
| `reels.py` | The four reels: P1's screen above P2's (1080×1920), cuts on movement, one freeze or zoom each, the game's sounds, the trailer music, the DENAI logo at the end (`cards.html` "logo", rendered with `RW=1080 RH=1920`). |
| `edit.py` | The cut (the journey runs through the six levels in order: whip pans with motion blur between levels, a route badge `r0`…`r6` filling in stop by stop, a dip to black into the cave): every shot is placed so its action lands on the beat; cards over blurred footage; split screen; captions; the game's sounds back where they happened. Writes `trailer-16x9.mp4` and `trailer-9x16.mp4`. |

## Running it

```bash
# 1. the server on the slowed clock (from workers/denai-coop)
npx wrangler dev ../../denai/game/trailer/worker-warp.mjs -c wrangler.jsonc --define TRAILER_K:0.12 --local --ip 127.0.0.1 --port 8787 --var ALLOWED_ORIGINS:http://127.0.0.1:8765 --var DEBUG_ENDPOINTS:1 --var HEARTBEAT_TIMEOUT_MS:20000
# 2. the takes (from denai/game); the dark cave is heavier: film it with K=0.04 (server and pages)
TAKES=/tmp/takes node trailer/scenes.cjs
K=0.04 TAKES=/tmp/takes node trailer/scenes.cjs gua pulau
# 3. cards, then the edit (fonts: Baloo 2 as TTF in <work>/../fonts, see edit.py)
node trailer/render-cards.cjs /tmp/cards   # text cards + route badges r0…r6
python3 trailer/edit.py /tmp/takes /tmp/cards /tmp/work /tmp/out
```

Needs: ffmpeg, Python 3 with numpy and scipy, and the Playwright Chromium.

### The vertical reels

```bash
# server on the slowed clock as above, then (from denai/game):
TAKES=/tmp/reels/takes node trailer/reels.cjs
RW=1080 RH=1920 node trailer/render-cards.cjs /tmp/reels/cards logo
python3 trailer/reels.py /tmp/reels/takes /tmp/reels/cards /tmp/reels/work /tmp/reels/out
```

# DENAI Co-op server (Cloudflare Worker + Durable Object)

This folder is the multiplayer server for the DENAI Co-op public preview (`/denai/coop/` on the website). It is **deployed separately from the website**:

| What | How it is deployed | Who |
|---|---|---|
| Website, including `/denai/coop/` | Git push to `main`; Cloudflare Pages deploys automatically | Git push |
| This server (`denai-coop` Worker and its `Room` Durable Object) | `npx wrangler deploy` from this folder | The owner, on their own computer, after `wrangler login` |

No secrets or API tokens are used by the server or committed here.

## Deploy (owner's computer)

Requirements: Node.js 20 or newer, and access to the Cloudflare account that hosts haziqbuilds.com.

```bash
cd workers/denai-coop
npm ci
npx wrangler login
npx wrangler deploy
```

- `npx wrangler login` opens the browser to authorise wrangler.
- `npx wrangler deploy` creates the `denai-coop` Worker and the `Room` Durable Object class (migration `v1`, SQLite-backed, available on the Workers Free plan).
- At the end it prints the address, for example `https://denai-coop.<your-subdomain>.workers.dev`.

Check it, replacing the address with yours:

```bash
curl -s -H "Origin: https://haziqbuilds.com" https://denai-coop.<your-subdomain>.workers.dev/api/new-room
```

It should print something like `{"room":"K7Q2MX"}`. A request without that `Origin` header gets `403`, and `/api/debug/room` gets `404`.

The printed address must then be set in `denai/coop/common/config.js` (`PRODUCTION_SERVER`) and added to the CSP `connect-src` in `/_headers` (as both `https://` and `wss://`). Only after that is the website pushed.

## Production settings (`wrangler.jsonc`)

| Variable | Value | Meaning |
|---|---|---|
| `ALLOWED_ORIGINS` | `https://haziqbuilds.com` | Only the DENAI website may create rooms or open room sockets |
| `ENABLED_LEVELS` | `hub,w1-l2-coop,w2-coop,pulau,p1,p2,p3,p4,p5,p6,m1,m2,hx` | The released co-op levels only. `m1` and `m2` (Lombong: 4 of 6 stations open each round) are Misi Berdua (replayable, new questions every round); `hx` is Cabaran Harian (Lombong with the day's questions, seeded from the Malaysia date, no replay). `pulau` + `p1`..`p6` are Ekspedisi Berdua (Main berdua page `denai/game/berdua.html`; rules shared with the page in `denai/game/src/coop/pulau/world.js`) |
| `HEARTBEAT_TIMEOUT_MS` | 10000 | A silent connection is treated as dropped after 10 s |
| `GRACE_MS` | 30000 | A dropped player keeps their seat for 30 s |
| `TRANSITION_GRACE_MS` | 60000 | Time allowed to load the next page (hub ↔ level) |
| `EMPTY_ROOM_TTL_MS` | 600000 | An empty room is deleted after 10 minutes |
| `POSITION_FLUSH_MS` | 5000 | Player positions are saved at most every 5 s, and only the `seats` key (keeps SQLite rows written low) |
| `PREVIEW_ENDS_AT` | *not set* (Beta, no expiry) | **Optional closing date** (see below) |

**Rate limits** (`ratelimits`, the Workers Rate Limiting binding) apply **per IP, across all rooms**:
- `/api/new-room`: 20 per 60 s.
- `/ws` (opening a room connection): 120 per 60 s.

Cloudflare counts them per location, so they are approximate. The limits are generous because a school class may share one IP. Inside each room there is also a per-connection message limit, and a flood closes that connection.

`DEBUG_ENDPOINTS` is deliberately absent. The debug routes also refuse any host other than `localhost`/`127.0.0.1`.

## Beta status and the optional closing date

Owner decision (Dec 2026): after the public preview, Co-op stays open as **Beta**, so `PREVIEW_ENDS_AT` is no longer set in `wrangler.jsonc`. **The Worker that is deployed now still has `2026-12-15T23:59:59+08:00`**: run `npx wrangler deploy` from this folder before that moment, or Co-op closes on 15 Dec.

If `PREVIEW_ENDS_AT` is set again, the Worker enforces the expiry itself, using its own clock. Cloudflare does not expire anything automatically. After `PREVIEW_ENDS_AT`:
- `/api/new-room` and `/ws` answer `410 PREVIEW_ENDED`, and `/api/status` reports `{"open": false}`.
- Rooms that are still open are closed within about 10 s (code 4009) and their stored state is deleted.
- The co-op pages show "Pratonton DENAI Co-op telah tamat." The **solo game is not affected**: it never uses this server.
- Nothing is deleted from the website, Git or the Worker code.

**To close Co-op on a date:** add `"PREVIEW_ENDS_AT": "<ISO date>"` to `vars` in `wrangler.jsonc` and run `npx wrangler deploy`.

## Take the server offline

```bash
npx wrangler delete
```

Run it from this folder. It removes the Worker and its stored rooms. The website stays up, but the co-op pages can no longer connect.

## Local development

```bash
npx wrangler dev --local --port 8787
```

Then serve the repository root with any static server and open `/denai/coop/` on `127.0.0.1`. `config.js` uses port 8787 when the page is on localhost.

# DENAI API (Cloudflare Worker + D1)

Server for the DENAI game (`/denai/game/`):

- parent accounts and cloud save;
- the weekly board (Papan mata);
- purchases paid by bank transfer;
- the owner's Telegram bot (notifications, Lulus/Tolak buttons, reports).

Owner decisions M6 to M9 are in `denai/MONETISATION-PLAN.md`.

The API is deployed separately from the website, the same way as `workers/denai-coop`. The owner deploys it from their own computer. No secret is ever committed: bank details and Telegram keys go in with `wrangler secret put`.

## What is stored

| Table | Content |
|---|---|
| `accounts` | Parent name, one contact (phone or email), generated child nickname, board choice, SHA-256 hashes of the device token and the recovery code |
| `saves` | The game's local progress keys (`denai-unified-v1`, `denai.energy.v1`, `denai.shop.v1`) as one blob |
| `scores` | Correct answers per account per week |
| `rosak_peranti` | Planet Rosak: a random device id, first day, first link tag, first day played (kept) |
| `rosak_hari` | Planet Rosak: counts per device per day (60 days) |
| `rosak_tahap` | Planet Rosak: how far each device got per day (60 days) |
| `rosak_lain` | Planet Rosak: saved mines continued, collapses by stars saved, tries after a collapse (60 days) |
| `rosak_suara` | Planet Rosak: answers and comments, without a device id (60 days) |
| `claims` | Purchase claims: item, amount, transfer reference, status |
| `owned` | Approved items |

Receipts are **not stored**. The image or PDF is forwarded to the owner's Telegram chat and dropped.

Parents can delete everything from the Akaun screen (`DELETE /api/me`).

## One-time setup (owner's computer)

Requirements: Node.js 20 or newer, and the Cloudflare account that hosts haziqbuilds.com.

1. **Telegram bot.**
   1. In Telegram, open **@BotFather**, send `/newbot` and follow the steps. Keep the token it gives you, for example `123456:ABC...`.
   2. Send any message to your new bot.
   3. Open `https://api.telegram.org/bot<TOKEN>/getUpdates` in a browser and note `"chat":{"id":...}`. That number is your chat id.
2. **Install and log in:**
   ```bash
   cd workers/denai-api
   npm ci
   npx wrangler login
   ```
3. **Create the database.**
   1. Run:
      ```bash
      npx wrangler d1 create denai
      ```
   2. Put the printed `database_id` in `wrangler.jsonc` (already set to the owner's database `denai`).
   3. Create the tables:
      ```bash
      npx wrangler d1 migrations apply denai --remote
      ```
4. **Secrets.** Each command asks for the value; nothing is written to the repo.
   ```bash
   npx wrangler secret put TG_TOKEN      # the BotFather token
   npx wrangler secret put TG_CHAT       # your chat id (only this chat can approve or read reports)
   npx wrangler secret put TG_SECRET     # any long random text, e.g. from: openssl rand -hex 24
   npx wrangler secret put PAY_BANK      # e.g. Maybank
   npx wrangler secret put PAY_NAME      # the account holder's name as the bank shows it
   npx wrangler secret put PAY_ACCOUNT   # the account number (or DuitNow ID)
   ```
   Until `PAY_ACCOUNT`, `PAY_BANK` and `PAY_NAME` are set, the shop says "Bayaran belum dibuka".
5. **Deploy:**
   ```bash
   npx wrangler deploy
   ```
   It prints the address, for example `https://denai-api.<subdomain>.workers.dev`.
6. **Connect the bot.** Open `https://denai-api.<subdomain>.workers.dev/api/tg/setup?key=<TG_SECRET>` in a browser. The bot replies "Bot DENAI disambungkan".
7. **If the address is not `https://denai-api.syhaziqdev.workers.dev`**, update it in two places:
   - `PRODUCTION_API` in `denai/game/src/net/api.js`;
   - the CSP `connect-src` in `/_headers`.

## Deploy from the Cloudflare dashboard (Workers Builds, no terminal)

The owner's setup (Dec 2026): Worker `denai-api` connected to `Azza-arch/Azza-arch`, production branch
`main` (it was `claude/denai-unified` until Dec 2026; that branch now holds an older API), root directory `workers/denai-api`, deploy command `npx wrangler deploy`. Every push to that
branch deploys the API. The tables were created once by pasting `migrations/0001_init.sql` into D1 → `denai` → Console
(with a `d1_migrations` row for `0001_init.sql`, so `wrangler d1 migrations apply` will not run it again).
The six secrets are added in `denai-api` → Settings → Variables and Secrets, type **Secret** (Text variables set in the
dashboard are replaced by `wrangler.jsonc` on the next build; secrets are kept).

## Bot commands (only the owner's chat)

| Command | What it does |
|---|---|
| `/laporan` | Families registered (total, today, 7 days); paid count and RM; families who paid; waiting; devices that played today and in the last 7 days with their correct answers (registered or not, via `/api/play`); registered players on this week's board; best sellers |
| `/tunggu` | Purchases waiting for approval (name, contact, amount, reference) |
| `/bayar` | The last 10 approved purchases |
| `/daftar` | The last 10 registrations |
| `/cari <name or phone>` | Find a family and what they own |
| `/rosak` | Planet Rosak: devices that ever played (goal 10,000), yesterday's players and where they came from, and the last 7 days: visitors who start, rounds won, rooms a friend joined, next-day return, new players brought by friends, answers to "Nak main lagi?" |
| `/suara` | The last 15 comments from Planet Rosak players |
| `/lulus DN-XXXXX`, `/tolak DN-XXXXX` | Approve or reject by code (the buttons under each receipt do the same) |

Automatic messages:

- every new registration;
- every receipt, with Lulus/Tolak buttons;
- account deletions;
- a daily report at 21:00 Malaysian time (cron `0 13 * * *` UTC).

**Before tapping Lulus, check the transfer in your bank app.** A receipt image can be faked.

## Allowed callers

- `ALLOWED_ORIGINS` (`https://haziqbuilds.com`) and any `https://*.ziqfolio.pages.dev` preview.
- Rate limits per IP: 5 registrations or restores per minute; 120 API calls per minute.
- The board accepts at most 30 correct answers per minute and 3000 per week per account.

## Development and tests

```bash
npm test                   # API unit tests (node:sqlite stands in for D1, Telegram is recorded)
npm run local              # the API on http://127.0.0.1:8788 with fake bank details
```

Open the game with `?api=http://127.0.0.1:8788` to use the local API.

The end-to-end test that drives the game against this API is `denai/game/tests/e2e/cloud.cjs` (`npm run e2e:cloud` in `denai/game`).

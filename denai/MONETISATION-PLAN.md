# DENAI monetisation plan (owner decisions, December 2026)

Status (9 Dec 2026): **the site code is live**. The owner approved publishing the whole preview branch, and `main` was
fast-forwarded to it. Energy, Kedai (permata cosmetics), the Akaun and Papan mata screens and the DENAI Penuh flow are
on haziqbuilds.com. Whether money can actually be taken depends on the `denai-api` Worker: until it is deployed with
`PAY_BANK`, `PAY_NAME` and `PAY_ACCOUNT` set, Beli answers "Bayaran belum dibuka" and grants nothing. The Tentang page
now describes energy and DENAI Penuh; `/denai/terma/` is still marked as a draft (noindex) until the owner reviews it.

## Decisions taken

| ID | Decision |
|---|---|
| M1 | No subscription. |
| M2 | One-time purchase "DENAI Penuh", **RM14.90**: unlimited energy and every world, for good. World 1 stays free (with energy). |
| M3 | In-app purchases are **cosmetics only** (character skins, hats, jump trails, about RM2.90–4.90). No energy refills for sale, nothing that changes play or answers. |
| M4 | Energy limits play time: it drains with active play and is full again in 5 hours. Notes and practice are never limited. |
| M5 | Payments on the web first, through a Malaysian FPX gateway (no app store). |
| M6 | (Dec 2026, replaces the gateway for now) **Manual transfer**: the parent transfers to the owner's own bank account (FPX, DuitNow or bank transfer) and uploads the receipt; the owner checks the bank and taps Lulus in Telegram. Money arrives at once, no gateway fee. A gateway (ToyyibPay) can be added later as an automatic option. |
| M7 | Parent accounts with cloud save replace the "Muat turun kemajuan (JSON)" button. Registration: parent name + phone **or** email + consent, behind the parent gate; no password; a recovery code shown once moves the account to another device. Children only get a generated nickname. |
| M8 | Weekly board (Papan mata) in the 2D game: correct answers this week, generated nicknames only, opt-out, resets Monday 00:00 MYT. |
| M9 | Owner notifications and reports by a private Telegram bot: new registrations, receipts with Lulus/Tolak, `/laporan`, `/tunggu`, `/bayar`, `/daftar`, `/cari`, and a daily report. |
| M10 | (Dec 2026, replaces the prices in M3) Characters and jump trails are **not sold for money**. They cost **permata** (gems) collected in the levels: 1 per gem in a finished level, 5 for the secret gem; 30 permata per character, 30 or 50 per trail. Permata cannot be bought and have no money value. DENAI Penuh (M2) is the only thing sold for money. |
| Hold | Teacher mode / class codes: on hold (owner, Dec 2026). |

## Energy (M4), as built

- 5 units; one unit is 10 minutes of active play (pause, menus and question dialogs do not count). Because the bar keeps
  refilling while you play (1 unit per hour), a full bar lasts about an hour of play.
- Empty to full in 5 hours, whether the game is open or not.
- Every 5 correct answers (Hub exercises, or questions in the game) give one unit back. Demo-mode answers give nothing.
- Shown where it helps and nowhere else (no clock on screen while learning):
  - Title: a chip with units and minutes, e.g. "⚡ 2/5 · ± 26 min main · +1 dalam 24 min".
  - In play: nothing while there is plenty; an orange "⚡ 6 min" chip under the gems in the last 10 minutes, pulsing
    in the last 2. A toast at 2 minutes left.
  - Pause menu: "⚡ Lebih kurang 6 min main lagi · tenaga 0/5", so a player can always check.
  - At 0 the game pauses with "Masa rehat!" (mascot, when the next unit comes, progress n/5 towards the next +1 from
    practice, Latihan soalan as the main button, then menu). MAIN on the title is blocked below one unit. Progress up to
    the last checkpoint is kept.
- Code: `denai/game/src/learn/energy.js` (pure rules + storage key `denai.energy.v1`), `src/ui/energy-dialog.js`,
  drain in `GroveScene.drainEnergy`, HUD bar in `HUDScene.drawEnergy`, earn hooks in `learn/ask.js` and
  `denai/hub/js/pages/exercise.js`. Tests: `tests/unit/energy.test.mjs`, `npm run e2e:energy`.
- It lives in this browser only, so clearing site data resets it. That is acceptable as a play rhythm; it is **not** a
  paywall until accounts exist.

## Shop (M2, M3), as built

- Title card → **Kedai**. The permata wallet, DENAI Penuh (RM14.90), then the 5 Kenney New Platformer Pack characters
  (Hijau free; Ungu, Merah jambu, Kuning, Krim 30 permata) and 4 jump trails (Tiada free; bintang, gelembung 30 permata;
  api 50 permata). M10: cosmetics were RM2.90–3.90 before Dec 2026; now permata only.
- Permata: finishing a level adds the gems collected in that run (secret gem counts 5) to the wallet in `denai.shop.v1`,
  so it travels with the cloud save; the results card says "+N permata untuk Kedai". A cosmetic is bought with a short
  confirm, no parent gate (no money involved). The server sells only `penuh`; a claim for any other item is refused.
- Characters share the same frames and body (only the art differs; CC0, full sheet now in
  `assets/kenney/new-platformer-pack/Spritesheets/`); trails reuse the particle pack. Looks only, never play.
- Every money purchase (DENAI Penuh) passes a **parent gate** (hold a button for 3 s), then `checkout()` in `src/learn/shop.js`, the one place
  FPX will plug in. Until then it answers "Bayaran belum dibuka" and grants nothing.
- **Test mode** (`?kedai=uji`, only on localhost and `*.pages.dev` previews, never on the live domain) grants items free so
  the flows can be tried.
- DENAI Penuh: no energy drain, the HUD bar shows full with a white bolt, MAIN is never blocked.
- Ownership is stored in this browser (`denai.shop.v1`) until accounts exist; the server's entitlement list will replace it.
- Code: `src/learn/shop.js`, `src/ui/shop-screen.js`, `player.js` (colour + trail), `grove.js`/`hud.js`/`title.js`.
  Tests: `tests/unit/shop.test.mjs`, `npm run e2e:shop`.
- Not in this game yet: "every world" for Penuh applies to the Solo worlds in `app/addmath/denai`, which have no energy
  or shop hook yet.

## Price research (public pages, December 2026; prices change, re-check before launch)

| Product | What you get | Price |
|---|---|---|
| SPM Notes 2026 (app) | revision notes | RM9.90/month, parent plan RM59.90/year |
| SPM Chat | AI study partner | RM20/month |
| Pandai Premium Lite | practice, all subjects, no live class | RM30/month, RM300/year |
| Pandai Premium | + live tuition | RM96/month, RM959.90/year |
| Tavis | online tuition, all subjects | RM99/month |

RM14.90 once is below a single month of most of these, which suits a one-subject game with no live teacher.

## Accounts, cloud save, board, purchases and the Telegram bot (M6-M9), as built

Server: `workers/denai-api` (Cloudflare Worker + D1, deployed by the owner; setup steps in its README). Game client:
`denai/game/src/net/api.js`, screens `ui/account-screen.js`, `ui/board-screen.js`, `ui/pay-dialog.js`.

- **Title card**: the JSON button is replaced by **Papan mata** and **Akaun** (the nickname once registered).
- **Akaun**: Daftar (parent gate, then name + phone/email + consent, board choice) → recovery code shown once. Signed
  in: nickname, last cloud save, Segerakkan sekarang, board on/off, purchase status, a file copy of progress, sign out,
  delete account and data (parent gate).
- **Cloud save**: on every visit to the title card (at most every 30 s). A newer cloud copy with no unsaved local change
  replaces local progress (the game restarts); otherwise the device's copy is uploaded. Restoring with the code takes
  the cloud copy and signs the old device out.
- **Papan mata**: each correct answer in the game counts (queued on the device, sent in batches of up to 10). Top 20 and
  the player's own place; equal scores share a place. Server caps: 30 a minute, 3000 a week.
- **Kedai**: Beli → parent gate → (no account: "Perlu akaun ibu bapa") → transfer details from the server, receipt
  upload, optional reference → code DN-XXXXX, "Menunggu kelulusan". After Lulus the item arrives on the next visit to
  Kedai ("Pembelian diluluskan!"). Test mode `?kedai=uji` on previews still grants for free.
- **Telegram**: see the bot commands in `workers/denai-api/README.md`.
- Personal data kept: parent name and one contact, for the account, purchases and support. Receipts are not stored.

Site: live on `main` since 9 Dec 2026. API: needs the owner's setup (README); not verified from the build session.

## Still needed before taking real money

1. **Owner setup**: Telegram bot, D1, secrets, `wrangler deploy` (`workers/denai-api/README.md`).
2. **Legal pages**: `/denai/terma/` has the price list, refund policy, terms and privacy notice as a **draft**. The owner
   reviews it, writes the effective date and removes the draft line and `noindex`. (The Tentang wording was updated on
   9 Dec 2026.)
3. **Support contact** on the shop and the privacy page (email or WhatsApp).
4. Optional later: ToyyibPay as an automatic option; the Solo worlds in `app/addmath/denai` unlocked for Penuh.

## Original gateway plan (superseded by M6 for now)

1. **Accounts**: parent sign-in (email link or Google), so a purchase follows the child to another device. Children's
   data: PDPA review first, collect the minimum (parent email only), no free text from children.
2. **Server**: Cloudflare Pages Functions + D1 (or KV) on the existing site: `POST /api/checkout`, the gateway's
   payment callback, and `GET /api/entitlements`. Gateway keys stay in Cloudflare secrets, never in the repo.
3. **Gateway**: an FPX gateway account in the owner's name (e.g. ToyyibPay, Billplz or Stripe FPX); fees roughly 1–3% or a fixed fee per transaction.
4. **Game**: replace the local ownership with the server's entitlements in `checkout()` / `load()`; unlock the Solo
   worlds in `app/addmath/denai` for Penuh.
5. **Legal pages**: price list, refund policy, terms, privacy update; then the "Percuma / tiada pembelian" wording changes.

# DENAI monetisation plan (owner decisions, December 2026)

Status: **energy and the shop screen are built on the preview branch only**. Real payment is **not built**. Nothing here is live, and the public
pages still say "Percuma, tanpa iklan, tiada pembelian dalam game"; they change only when the owner approves going live.

## Decisions taken

| ID | Decision |
|---|---|
| M1 | No subscription. |
| M2 | One-time purchase "DENAI Penuh", **RM14.90**: unlimited energy and every world, for good. World 1 stays free (with energy). |
| M3 | In-app purchases are **cosmetics only** (character skins, hats, jump trails, about RM2.90–4.90). No energy refills for sale, nothing that changes play or answers. |
| M4 | Energy limits play time: it drains with active play and is full again in 5 hours. Notes and practice are never limited. |
| M5 | Payments on the web first, through a Malaysian FPX gateway (no app store). |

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

- Title card → **Kedai**. DENAI Penuh (RM14.90) on top, then the 5 Kenney New Platformer Pack characters (Hijau free;
  Ungu, Merah jambu, Kuning, Krim RM2.90) and 4 jump trails (Tiada free; bintang, gelembung RM2.90; api RM3.90).
- Characters share the same frames and body (only the art differs; CC0, full sheet now in
  `assets/kenney/new-platformer-pack/Spritesheets/`); trails reuse the particle pack. Looks only, never play.
- Every purchase passes a **parent gate** (hold a button for 3 s), then `checkout()` in `src/learn/shop.js`, the one place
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

## What purchases need (not built; needs owner approval with scope before any work)

1. **Accounts**: parent sign-in (email link or Google), so a purchase follows the child to another device. Children's
   data: PDPA review first, collect the minimum (parent email only), no free text from children.
2. **Server**: Cloudflare Pages Functions + D1 (or KV) on the existing site: `POST /api/checkout`, the gateway's
   payment callback, and `GET /api/entitlements`. Gateway keys stay in Cloudflare secrets, never in the repo.
3. **Gateway**: an FPX gateway account in the owner's name (e.g. ToyyibPay, Billplz or Stripe FPX); fees roughly 1–3% or a fixed fee per transaction.
4. **Game**: replace the local ownership with the server's entitlements in `checkout()` / `load()`; unlock the Solo
   worlds in `app/addmath/denai` for Penuh.
5. **Legal pages**: price list, refund policy, terms, privacy update; then the "Percuma / tiada pembelian" wording changes.

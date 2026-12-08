# DENAI monetisation plan (owner decisions, December 2026)

Status: **energy is built on the preview branch only**. Purchases are **not built**. Nothing here is live, and the public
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
- At 2 minutes left a toast warns; at 0 the game pauses with "Tenaga habis, rehat dulu!" (wait time, practice link, menu).
  MAIN on the title is blocked below one unit. Progress up to the last checkpoint is kept.
- Code: `denai/game/src/learn/energy.js` (pure rules + storage key `denai.energy.v1`), `src/ui/energy-dialog.js`,
  drain in `GroveScene.drainEnergy`, HUD bar in `HUDScene.drawEnergy`, earn hooks in `learn/ask.js` and
  `denai/hub/js/pages/exercise.js`. Tests: `tests/unit/energy.test.mjs`, `npm run e2e:energy`.
- It lives in this browser only, so clearing site data resets it. That is acceptable as a play rhythm; it is **not** a
  paywall until accounts exist.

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
4. **Game**: `Penuh` → energy unlimited and worlds unlocked when the entitlement says so; a cosmetics shop screen; a
   parent gate (simple adult check) before any payment screen.
5. **Legal pages**: price list, refund policy, terms, privacy update; then the "Percuma / tiada pembelian" wording changes.

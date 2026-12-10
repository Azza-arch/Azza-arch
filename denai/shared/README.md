# DENAI shared design system ("Buku Lapangan")

One set of tokens and components for every DENAI surface. Each surface keeps its own character on top:
Home is a game title scene, the Learning Hub is calm paper, Solo keeps Kenney wood and ribbon, Co-op keeps its dark game bar.

| File | What it is | Used by |
|---|---|---|
| `tokens.css` | Colours (with contrast notes), the three self-hosted typefaces, spacing, radius, touch size, `[hidden]` rule | every DENAI page, all 9 game pages, Hub, Co-op |
| `components.css` | `.dn-btn` (gold / wood / line / quiet), site header + tab bar, `.dn-chip` status chips, `.dn-trail` Garis Denai progress, `.dn-touch`/`.dn-tb` touch controls, `.dn-sign`, `.dn-toast` | Home, Play, Tentang, Hub (chips), Co-op (chips) |
| `page.css` | Web page frame: width, reading measure, type scale, scrolling table | Play, Tentang |
| `icons.js` | 16×16 pixel icons (`icon(name)`), same grid as `app/addmath/denai/assets/icons` | site nav, door planks |
| `site.js` | `mountSiteNav(current)`: header (Utama · Belajar · Main · Tentang) and phone tab bar | Home, Play, Tentang |
| `journey.js` | Read-only facts and progress for Home / Play / Tentang (registries + existing saves; writes nothing) | Home, Play, Tentang |
| `fonts/` | Pixelify Sans, Nunito, JetBrains Mono (latin, woff2) with their SIL OFL licences | `tokens.css` |

The game's own chrome restyle lives in `app/addmath/denai/src/v14/ui/skin.css` (loaded last on every game page); canvas text uses `src/v14/ui/fonts.js`.

## Rules

- **One gold action per screen.** Gold = the next step. Secondary: wood inside the game, line on the web.
- **State is never colour alone.** Chips carry an icon and words; the Garis Denai shows done / current / open / locked by shape.
- **Type.** Pixelify Sans only for short labels and headings (≥ 18 px, never body). Nunito for everything read. JetBrains Mono for numbers, codes and equations (Pixelify's small digits are hard to read, so number badges use Mono).
- **Shape.** Radius 5 px (8 px for large cards). The hard offset shadow `--dn-lift` marks the one object that is the next action.
- **Touch.** Every control is at least 44 × 44 CSS px. Solo and Co-op touch controls share one look: paper discs, ink outline, gold jump, forest action.
- **Motion.** Stepped (`steps(2–4)`) like the sprites; every ambient loop stops under `prefers-reduced-motion`.
- **Data.** Public pages show content counts from the registries only. No player numbers (owner decision, Dec 2026).

## Breakpoints

Phone portrait < 600 px · phone landscape `(orientation: landscape) and (max-height: 540px)` · tablet ≥ 600 / 768 px · desktop ≥ 900–960 px. The Hub keeps its existing 600 / 760 / 900 / 960 breakpoints.

## Logo and the installable app

- **Logo:** `img/logo/mark.svg` (the green explorer mascot in its helmet on a forest green tile, redrawn as a vector after Kenney's CC0 alien in `game/assets/ui/mascot_green_happy.png`). Sizes rendered from it: `icon-16/32/48/192/512.png`, `favicon.ico` (16+32+48), `maskable-192/512.png` (full bleed, for Android adaptive icons), `apple-touch-icon.png` (180, no transparency). Headers show it beside the word DENAI (`.mark__logo`, `.dn-logo`, game `.wordmark__logo`).
- **App:** `manifest.webmanifest` (scope `/denai/`, start `/denai/?dari=app`, shortcuts to the game, Taman Nombor and the notes) and `sw.js` (network first for pages and code, cached copy only when offline; images, fonts and sounds from the cache with a background refresh; `offline.html` for a page never opened). `shared/pwa.js` registers the worker and shows `[data-pasang]` (install button) or `[data-pasang-ios]` (iPhone hint). Every DENAI page carries the same head block (manifest, icons, `pwa.js`).
- After a change to the caching rules, bump `VERSION` in `sw.js` so old caches are dropped.

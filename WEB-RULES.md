# Web rules: ikut brand, bukan AI slop

Rules for every website we build: haziqbuilds pages, DENAI pages, and client sites.
Read this before writing or restyling a page. `PRODUCT.md` (haziqbuilds) and
`denai/shared/tokens.css` (DENAI) hold the brand facts. This file decides how we use them.

The 20 signs come from a popular reel ("20 Signs a Design Is AI Slop") and from
community lists built on it. They are an opinion, not a standard. Each one is a
problem when it is a **default** (no reason behind it), not because the thing is
banned. The test for every choice: *can you say why this page needs it?*
If the only answer is "it looks modern", remove it.

## 1. The 20 signs and our rule for each

| # | Sign | Our rule |
|---|------|----------|
| 1 | Arrows on every button | Arrow only when the button goes somewhere else (next step, external link). Never on "Hantar", "Beli", "Main". At most one arrow per screen. |
| 2 | Little dots between words ("Fast · Simple · Local") | Write a sentence instead. Dots are for metadata only (date · read time). |
| 3 | Overusing eyebrows (small caps label above every heading) | At most one eyebrow per page, and only when it adds info the heading lacks. |
| 4 | Cream backgrounds | Cream is allowed **only** where the brand already owns it: DENAI's `--dn-paper` is a parchment/map world. haziqbuilds is dark ink `#070b1a` + lime `#c7ff41`. Client sites get their own colour from their logo/shop, not cream by default. |
| 5 | One italic word in the headline | No. Emphasis comes from the words. |
| 6 | Sparkle icons ✨ | Never, unless the product really does AI and the user needs to know that button uses it. |
| 7 | Everything in a card | Cards only for things that are really separate items (a project, a price plan, a level). Text sections sit on the page. |
| 8 | The word "quiet" | Banned in copy ("quiet confidence", "quietly powerful"). |
| 9 | Numbered sections (01, 02, 03) | Only for real steps the visitor follows in order. |
| 10 | Pulsing green dots ("Live", "Available") | Only when it shows a real live state that updates (e.g. DENAI room is online). Never decoration. |
| 11 | Blurry glows behind the hero | No gradient blobs. Use a real image: product screenshot, game scene, the owner, the shop. |
| 12 | Instrument Serif | Not used. Our fonts: haziqbuilds site fonts; DENAI uses Pixelify Sans (display), Nunito (body), JetBrains Mono. Client: pick a font for a reason (shop signage, audience age), write the reason in the PR. |
| 13 | Coloured left borders on boxes | Only for real alerts (warning/error/info) and only from the status colours. |
| 14 | Three icon cards in a row | Do not default to 3 features with icons. Show the thing itself: a screenshot, a short demo, a price table. |
| 15 | Pills above the headline ("New ✨ v2 is here") | Only for a real, dated announcement, removed after 2 weeks. |
| 16 | The word "real" ("real results", "real people") | Banned unless contrasting with something fake. Show the proof instead. |
| 17 | Made-up stats ("10k+ users", "99% satisfied") | **Never.** Every number must have a source we can show (analytics, server count, invoice). `PRODUCT.md` already forbids invented user numbers and testimonials. DENAI player counts only from the server counter. |
| 18 | Two-word sentences. Like this. Very punchy. | Write normal sentences. One short line for effect per page is fine. |
| 19 | Sections fading in on scroll | No scroll-reveal on content. Motion only for feedback (press, success) and must respect `prefers-reduced-motion`. |
| 20 | Dithering / grain overlays | No texture overlays. DENAI's pixel art is the game's art style, not a filter, so it stays. |

## 2. Brand first

Before designing, write these 4 lines in the PR or brief:

1. **Who visits** (e.g. Terengganu kedai owner on a phone, parent with a 7-year-old).
2. **The one thing they should do** (WhatsApp, buy, play).
3. **The proof we actually have** (screenshots, shop photos, a live game, a winner award). No proof means no claim.
4. **The brand source**: logo colours, signage, packaging, existing tokens. Colours and fonts come from here, not from a template.

### haziqbuilds
- Dark ink + lime `#c7ff41`, wordmark `haziq` + lime `builds`.
- Public site copy is English, clear and direct.
- Lead with shipped work (screenshots), then the person.

### DENAI
- Use `denai/shared/tokens.css` only. Do not add colours outside it.
- Radius is 5 px (8 px large). Square corners read as pixel.
- Gold is for the main action and rewards only.
- Copy is Malay, for kids and parents: short, warm, no jargon.

### Client sites
- One accent colour taken from their brand. The rest is neutral.
- Their own photos beat stock. Stock beats AI images. AI images need the client's OK.
- Contact is a WhatsApp button and a phone number that work on the first tap.

## 3. Writing rules (copy is design too)

- Say what it is in the first line: "Website untuk kedai kecil, siap dalam 7 hari", not "Elevate your digital presence".
- Banned words: elevate, seamless, unlock, empower, journey, game-changer, cutting-edge, quiet, real (see #16), "in today's world".
- No em-dash chains, no "It's not X, it's Y" lines.
- Prices are written plainly (RM499 Starter, RM899 Business, from RM1,500 Custom).

## 4. Checklist before shipping a page

- [ ] Count the signs above. More than 2 that have no written reason means redo that section.
- [ ] Every number on the page has a source.
- [ ] The hero shows the actual product, place or person.
- [ ] Works at 360 px wide; the main button is visible without scrolling.
- [ ] Text contrast at least 4.5:1; focus ring visible; works with keyboard.
- [ ] `prefers-reduced-motion` turns off non-essential motion.
- [ ] Page weight is reasonable (images in webp, sized to their slot).

## Sources

- [inceptor issue #416: rules from the "20 signs" list](https://github.com/ArtemioPadilla/inceptor/issues/416)
- [Suydev/no-ai-slop](https://github.com/Suydev/no-ai-slop)
- [febbhav/signs-of-ai-design](https://github.com/febbhav/signs-of-ai-design)
- [miqdadbadjuber/anti-slop SKILL.md](https://github.com/miqdadbadjuber/anti-slop/blob/main/skills/antislop/SKILL.md)
- [DEV: Is your website AI slop?](https://dev.to/laurilllll/is-your-website-ai-slop-how-to-tell-and-how-to-fix-it-1fn5)
- [sistercompany.ai: 10 giveaways](https://www.sistercompany.ai/blog/signs-your-website-was-designed-by-ai)
- [developersdigest: 16 patterns](https://www.developersdigest.tech/blog/ai-design-slop-and-how-to-spot-it)
- [ralabs: reviewing AI-generated interfaces](https://ralabs.org/blog/ai-design-slop-how-to-review-ai-generated-interfaces/)

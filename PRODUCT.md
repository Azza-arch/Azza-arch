# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary visitors are Malaysian SME owners, organisations, educators, founders and personal brands who need a focused website, landing page, sales page or lightweight business presence without agency-sized complexity.

## Product Purpose

`haziqbuilds.com` is the personal portfolio and freelance enquiry site for Syed Muhammad Haziq, trading as **haziqbuilds**. It should help visitors understand what Haziq builds, trust the quality of his work, review selected projects, and contact him for website work.

## Positioning

Founder-minded developer from Terengganu who builds practical websites and products. The portfolio should lead with shipped web/product work, then show the person behind it: KadMeHQ founder, Oxford EduVision developer, Software Development graduate and Unity learning-game builder.

## Operating Context

The site is deployed to Cloudflare Pages from GitHub for `haziqbuilds.com`. Contact should stay simple and reliable: email-first, with WhatsApp as a secondary direct channel. Security headers (CSP, HSTS, etc.) are served from the `_headers` file; the per-page `<meta>` CSP is kept as a fallback until `_headers` is verified live.

## Capabilities and Constraints

- Static hand-written HTML/CSS/JS only for now; no build step.
- `assets/site.css` holds the shared styles for index, work, about and 404. There
  is no AOS or icon library any more. Every demo has its own CSS.
- Colour: night blue `#0b1433` and white lead, blue `#2746c7` supports, lime is
  for one main button per screen.
- The DENAI crew leads the brand: Juru is huge in the hero, all of them close
  every page edge to edge, and they sit on the demo stage, prices and form.
  They are inlined from `denai/img/maskot/` so their eyes can follow the pointer.
  They never appear inside a demo. Haziq himself appears as a photo, not a cartoon.
- Main site shapes are round with thick buttons (Rubik headings). Each demo has its
  own shape language: Bot Pok Mat portholes and pills, Long Kabinet square-cut,
  Bakar Subuh loaf domes, Drawbridge Run slanted, Sora Brew full circles (cup as sun),
  Anjung Nyiur joinery-soft corners. Do not reuse one layout for all.
- Demos start from a photo: no suitable photo, no demo. Colours come from the
  photo. Every business in `demos/` is fictional and says so in its footer.
- Anjung Nyiur has a 3D house (`demos/anjung-nyiur/rumah3d.js`). Its shape and colour follow
  `images/timber-house.webp`; roof pitch and post spacing are estimates from that photo and the
  back half is invented to fit the four bedrooms. It is an interpretation, not a survey, and the
  footer says so. Rebuild: `model/textures.py`, then `model/build.py` (usage at the top of each).
- Demo photo sources (all Unsplash, from commits `7e22903` and `89a1da0`): Redang beach
  `dFBK4wQU7d0` and turtles `fhYWii3Yk4s` by Nazarizal Mohammad, KT drawbridge
  `VDGY-hTW9yA` by Zhen zz, timber house by Ainur Iman
  (`BNlHp0VbpTQ` no longer opens, so link the profile). Coffee and bread
  photographers are listed in the private `sora-brew-design-notes.md`. Record the
  source of every new photo here.
- `assets/images/demos/*.webp` are screenshots of the demos, used by the
  homepage picker and work page. Retake them when a demo changes.
- Official accent color is lime `#c7ff41`.
- KadMeHQ / KadMe is Haziq's own product.
- Tafaqquh and FoTLI are Oxford EduVision work and must be credited that way.
- SPEED is not ready for the Work section.
- mywarisan is skipped until approved material is available.
- Case studies should not invent user numbers, commercial results or testimonials.

## Brand Commitments

Use the `haziqbuilds` identity (the wordmark is `haziq` + lime `builds`); `SYHAZIQDEV` is a legacy handle only. Voice should be clear, practical, direct and fully English on the public site. The brand may show personality, but the primary positioning is developer + founder, not artist-first.

## Pricing (owner decision, Sept 2026)

Starter RM499, Business RM899, Custom website from RM1,500, custom web systems quoted individually. Domain and hosting are third-party costs. Optional static-site care plan about RM300/year. RM399 is not advertised.

## Evidence on Hand

- Live domain: `https://haziqbuilds.com/`
- Logo: `assets/images/logo.png`
- Hero portrait: `assets/images/hero-cutout.webp` and `assets/images/hero-cutout.png`
- Project screenshots: `assets/images/projects/kadme.webp`, `tafaqquh.webp`, `fotli.webp`
- Current public proof: KadMeHQ founder, Oxford EduVision developer, EduGC 2025 Professional Category winner, Software Development graduate.
- KadMe case material is early-stage; no user results yet.
- Tafaqquh includes structured turath learning and a public Tanya Ustaz Q&A route.
- Sirah Explorer has 24 levels, group play, 1v1 mode and leaderboard.

## Product Principles

- Ship the useful version first, then improve.
- Keep the primary pitch focused on clear websites for Malaysian small businesses. Custom web systems are accepted only on an individual scoped quotation, never implied as part of the website packages.
- Be honest about ownership and credits.
- Let product thinking shape the copy, not just the visuals.
- Prefer fast, readable, direct pages over complicated systems.

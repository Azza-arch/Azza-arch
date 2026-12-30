<style>
/* ================================================================
   MyWarisan landing v13
   Arah reka: ikut demo haziqbuilds (anjung-nyiur, sora-brew)
   - latar gambar asal (mw-bg.jpg) KEKAL di seluruh halaman, tiada blok warna penuh
   - kandungan atas helaian kertas rata (tiada bayang), seperti dokumen arkib di atas meja
   - satu font display berkarakter (Alegreya, akar kaligrafi/sastera) + badan sans biasa (Alegreya Sans)
   - senarai bergaris 1px ganti kad, butang segi empat, pautan teks bergaris bawah
   - tiada gradient pada butang, tiada glow, tiada bayang kad
   Skop: .mw-landing dan body:has(.mw-landing) sahaja.
   ================================================================ */
.mw-landing {
    /* Palet ikut warna logo MyWarisan (tiada merah, tiada hijau) */
    --kertas: #f4ead3;        /* krim logo #ecddbb, dicerahkan untuk bacaan */
    --kertas-2: #eadcbc;
    --dakwat: #2a170c;        /* perang paling gelap logo #3b1c10 */
    --dakwat-2: #5a3a22;      /* coklat logo #673922 */
    --perang: #6b3d1c;        /* butang & pautan */
    --perang-2: #4a2812;
    --tembaga: #7a4a1e;       /* tembaga logo #af763b, digelapkan untuk teks */
    --emas: #c0954a;          /* garis & bingkai (emas logo #d3aa57) */
    --emas-terang: #d3aa57;   /* teks atas coklat gelap */
    --coklat: #442212;        /* perang logo, untuk kaki halaman */
    --garis: rgba(42, 23, 12, .18);
    --garis-terang: rgba(244, 234, 211, .28);

    --display: 'Alegreya', Georgia, serif;
    --body: 'Alegreya Sans', 'Segoe UI', system-ui, sans-serif;
    --label: 'Alegreya Sans SC', 'Alegreya Sans', system-ui, sans-serif;

    color: var(--dakwat);
    font-size: 18px;
    line-height: 1.6;
    margin-bottom: calc(-1 * (var(--mw-tabbar-h, 78px) + 30px));
}

/* Font: menang atas "body * { … !important }" dalam head.blade.php */
body .mw-landing, body .mw-landing * { font-family: var(--body) !important; }
body .mw-landing h1, body .mw-landing h2, body .mw-landing h3, body .mw-landing h1 em,
body .mw-landing .ml-brand span, body .mw-landing .ml-brand em, body .mw-landing .ml-facts b,
body .mw-landing .ml-about-lede, body .mw-landing .ml-initial {
    font-family: var(--display) !important;
}
body .mw-landing .ml-kicker, body .mw-landing .ml-cap, body .mw-landing .ml-facts span,
body .mw-landing .ml-kat-no { font-family: var(--label) !important; }

/* Rangka layout pada landing: latar asal kekal; bar atas layout diganti bar landing */
body:has(.mw-landing) .mw-topbar { display: none; }
@media (min-width: 900px) {
    body:has(.mw-landing) .mw-tabbar-shell { display: none; }
    body:has(.mw-landing) .mw-app { padding-bottom: 0; }
    .mw-landing { margin-bottom: 0; }
}

.mw-landing *, .mw-landing *::before, .mw-landing *::after { box-sizing: border-box; }
.mw-landing h1, .mw-landing h2, .mw-landing h3 { margin: 0; text-wrap: balance; text-transform: none; text-shadow: none; letter-spacing: 0; color: inherit; }
.mw-landing p { margin: 0; max-width: none; }
.mw-landing a { color: inherit; }
.mw-landing img { display: block; max-width: 100%; }
.mw-landing :focus-visible { outline: 3px solid var(--perang); outline-offset: 4px; }
.ml-foot :focus-visible { outline-color: var(--emas-terang); }
.ml-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }

.ml-wrap { width: min(1200px, calc(100% - 48px)); margin-inline: auto; }
@media (max-width: 599px) { .ml-wrap { width: calc(100% - 36px); } }

.ml-kicker { font-size: 16px; font-weight: 700; letter-spacing: .06em; color: var(--perang); margin-bottom: 12px !important; }
.ml-kicker--tembaga { color: var(--tembaga); }
.ml-kicker--emas { color: var(--emas-terang); }

.ml-text-link {
    display: inline-flex; align-items: center; gap: 8px; min-height: 44px;
    font-size: 17px; font-weight: 700; text-decoration: underline; text-underline-offset: 5px; text-decoration-thickness: 1px;
}
.ml-text-link:hover { text-decoration-thickness: 2px; }
.ml-text-link span { transition: transform .2s ease; }
.ml-text-link:hover span { transform: translateX(3px); }


/* ── Bar atas: lutsinar atas latar asal (seperti bar asal), teks dakwat ── */
.ml-top { position: relative; z-index: 40; color: var(--dakwat); background: rgba(244, 234, 211, .84); border-bottom: 1px solid rgba(181, 131, 42, .55); }
.ml-top-row { display: flex; align-items: center; gap: 28px; min-height: 72px; }
.ml-brand { display: inline-flex; align-items: center; gap: 10px; text-decoration: none; color: var(--dakwat) !important; }
.ml-brand img { width: 38px; height: 38px; object-fit: contain; }
.ml-brand span { font-size: 25px; font-weight: 800; line-height: 1; }
.ml-brand em { font-style: normal; color: var(--tembaga); }
/* tembaga atas kertas: 6:1 */
.ml-nav { display: flex; gap: clamp(14px, 2vw, 28px); margin-left: auto; }
.ml-nav a { font-size: 17px; font-weight: 700; text-decoration: none; color: var(--dakwat); }
.ml-nav a:hover { text-decoration: underline; text-underline-offset: 5px; }
.ml-top-act { display: flex; align-items: center; gap: 6px; }
.ml-top-cta {
    display: inline-flex; align-items: center; gap: 8px; min-height: 42px; padding: 0 16px;
    background: var(--perang); color: #fff; border: 0; border-radius: 0; cursor: pointer;
    font-size: 16px; font-weight: 700;
}
.mw-landing .ml-top-cta.mw-search-btn { width: auto; height: auto; }
.ml-top-cta:hover { background: var(--perang-2); }
.ml-top-cta svg { width: 18px; height: 18px; }
.ml-burger { width: 44px; height: 44px; display: grid; place-items: center; border: 0; background: transparent; color: var(--dakwat); cursor: pointer; padding: 0; }
.ml-burger svg { width: 24px; height: 24px; }
@media (max-width: 999px) { .ml-nav { display: none; } .ml-top-act { margin-left: auto; } }
@media (max-width: 479px) { .ml-top-cta span { display: none; } .ml-top-cta { padding: 0 12px; } }

/* ── Hero: terus atas latar asal. Tabir kertas lembut di belakang lajur teks sahaja ── */
.ml-hero {
    padding: clamp(44px, 7vw, 96px) 0 clamp(48px, 7vw, 96px);
    background: linear-gradient(90deg, rgba(244, 234, 211, .9) 0%, rgba(244, 234, 211, .84) 46%, rgba(244, 234, 211, .2) 72%, rgba(244, 234, 211, 0) 100%);
}
.ml-hero-grid { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(0, .75fr); gap: clamp(28px, 5vw, 64px); align-items: center; }
.ml-hero h1 {
    font-size: clamp(44px, 6.6vw, 92px); font-weight: 800; line-height: .96; letter-spacing: -.015em;
    color: var(--dakwat); max-width: 13ch;
}
.ml-hero h1 em { font-style: italic; font-weight: 500; color: var(--tembaga); }
.ml-lede { margin-top: 24px !important; max-width: 34em !important; font-size: clamp(18px, 1.6vw, 21px); color: var(--dakwat); font-weight: 500; }
.ml-search { display: flex; max-width: 580px; margin-top: 32px; border: 2px solid var(--dakwat); background: #fffdf8; }
.ml-search:focus-within { border-color: var(--perang); box-shadow: 0 0 0 3px rgba(107, 61, 28, .25); }
.ml-search input { flex: 1; min-width: 0; border: 0; outline: 0; background: transparent; padding: 15px 16px; font-size: 18px; color: var(--dakwat); box-shadow: none; }
.ml-search input::placeholder { color: #5f5444; opacity: 1; }
.ml-search button { border: 0; border-radius: 0; padding: 0 28px; background: var(--perang); color: #fff; font-size: 18px; font-weight: 700; cursor: pointer; }
.ml-search button:hover { background: var(--perang-2); }
.ml-hero .ml-text-link { margin-top: 10px; color: var(--perang); }
.ml-hero-art { margin: 0; justify-self: center; width: min(100%, 440px); }
.ml-hero-art img { width: 100%; height: auto; filter: drop-shadow(0 18px 26px rgba(40, 20, 4, .4)); }
@media (max-width: 899px) {
    .ml-hero { background: linear-gradient(180deg, rgba(244, 234, 211, 0) 0%, rgba(244, 234, 211, .86) 34%, rgba(244, 234, 211, .9) 100%); }
    .ml-hero-grid { grid-template-columns: minmax(0, 1fr); }
    .ml-hero-art { order: -1; width: min(58vw, 250px); }
    .ml-hero h1 { max-width: none; }
}
@media (max-width: 479px) { .ml-search button { padding: 0 18px; } .ml-search input { padding: 14px 12px; font-size: 17px; } }

/* ── Fakta arkib: helaian bergaris (seperti stay-facts) ── */
.ml-facts { padding: 0 0 clamp(24px, 3vw, 36px); }
.ml-facts-row { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); background: var(--kertas); border-top: 4px solid var(--emas); padding: 0 clamp(20px, 3vw, 36px); }
.ml-facts a { display: grid; gap: 2px; padding: 26px 22px 24px; text-decoration: none; border-left: 1px solid var(--garis); }
.ml-facts a:first-child { border-left: 0; padding-left: 0; }
.ml-facts a:hover b { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 6px; }
.ml-facts span { font-size: 16px; font-weight: 700; letter-spacing: .06em; color: var(--perang); }
.ml-facts b { font-size: clamp(40px, 4.6vw, 60px); font-weight: 800; line-height: 1; color: var(--tembaga); }
.ml-facts small { font-size: 16px; color: var(--dakwat-2); }
@media (max-width: 699px) {
    .ml-facts-row { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .ml-facts a { padding: 20px 0 18px 18px; }
    .ml-facts a:nth-child(odd) { border-left: 0; padding-left: 0; }
    .ml-facts a:nth-child(n+3) { border-top: 1px solid var(--garis); }
}

/* ── Seksyen: latar asal kelihatan di sekeliling; kandungan atas helaian kertas rata ── */
.ml-block { padding: clamp(12px, 1.8vw, 18px) 0; }
.ml-block > .ml-wrap { background: var(--kertas); border-top: 4px solid var(--emas); padding: clamp(28px, 5vw, 64px) clamp(20px, 4vw, 56px); }
.ml-block--tembaga > .ml-wrap { border-top-color: var(--tembaga); }
.ml-block--perang > .ml-wrap { border-top-color: var(--perang); }
@media (max-width: 599px) { .ml-block > .ml-wrap { width: calc(100% - 20px); } }
.ml-block h2 { font-size: clamp(38px, 5vw, 64px); font-weight: 800; line-height: 1; letter-spacing: -.01em; }
.ml-split { display: grid; grid-template-columns: minmax(0, .8fr) minmax(0, 1.2fr); gap: 32px clamp(40px, 7vw, 104px); align-items: start; }
.ml-split-head p:not(.ml-kicker) { margin-top: 18px !important; font-size: 18px; max-width: 30em !important; }
.ml-split-head .ml-text-link { margin-top: 14px; }
.ml-split-head p:not(.ml-kicker) { color: var(--dakwat-2); }
.ml-block .ml-text-link { color: var(--perang); }
@media (max-width: 899px) { .ml-split { grid-template-columns: minmax(0, 1fr); } }

.ml-row-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px 32px; flex-wrap: wrap; margin-bottom: 36px; }

/* ── Negeri: senarai bergaris, bukan kotak ── */
.ml-negeri { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); border-top: 1px solid var(--garis); }
.ml-negeri li { border-bottom: 1px solid var(--garis); }
.ml-negeri li:nth-child(even) { border-left: 1px solid var(--garis); }
.ml-negeri a { display: flex; align-items: center; gap: 14px; min-height: 60px; padding: 10px 16px 10px 0; text-decoration: none; font-size: 18px; font-weight: 700; }
.ml-negeri li:nth-child(even) a { padding-left: 18px; }
.ml-negeri a:hover { color: var(--perang); background: var(--kertas-2); }
.ml-flag { width: 42px; height: 28px; flex: none; overflow: hidden; box-shadow: 0 0 0 1px var(--garis); background: var(--kertas-2); display: grid; place-items: center; }
.ml-flag img { width: 100%; height: 100%; object-fit: cover; }
@media (min-width: 1100px) { .ml-negeri { grid-template-columns: repeat(3, minmax(0, 1fr)); } .ml-negeri li:nth-child(even) { border-left: 0; } .ml-negeri li:not(:nth-child(3n+1)) { border-left: 1px solid var(--garis); } .ml-negeri li:nth-child(even) a { padding-left: 0; } .ml-negeri li:not(:nth-child(3n+1)) a { padding-left: 18px; } }

/* ── Potret: gambar + kapsyen di bawah, tiada kotak kad ── */
.ml-people { display: grid; gap: 34px clamp(16px, 2.4vw, 28px); }
.ml-people--4 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.ml-people--3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
@media (max-width: 899px) { .ml-people--3 { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 459px) { .ml-people--4, .ml-people--3 { gap: 26px 14px; } }
.ml-person { display: grid; align-content: start; gap: 8px; text-decoration: none; }
.ml-portrait { display: grid; place-items: center; aspect-ratio: 4 / 3; overflow: hidden; background: var(--kertas-2); }
.ml-portrait--sq { aspect-ratio: 1 / 1; }
.ml-portrait img { width: 100%; height: 100%; object-fit: cover; object-position: center 25%; transition: transform .4s ease; }
.ml-person:hover .ml-portrait img { transform: scale(1.03); }
.ml-initial { font-size: 64px; font-weight: 800; color: var(--dakwat-2); }
.ml-cap { margin-top: 6px; padding-top: 10px; border-top: 1px solid var(--garis); font-size: 15px; font-weight: 700; letter-spacing: .05em; color: var(--dakwat-2); }
.ml-person h3 { font-size: clamp(20px, 1.9vw, 24px); font-weight: 700; line-height: 1.2; }
.ml-person:hover h3 { text-decoration: underline; text-underline-offset: 4px; text-decoration-thickness: 1px; }
.ml-person--sultan .ml-cap { border-top: 2px solid var(--tembaga); }

/* ── Katalog manuskrip: senarai bergaris seperti menu sora-brew ── */
.ml-katalog { list-style: none; margin: 0; padding: 0; border-top: 2px solid var(--dakwat); }
.ml-katalog li { border-bottom: 1px solid var(--garis); }
.ml-katalog a { position: relative; display: grid; grid-template-columns: 90px minmax(0, 1fr) auto; gap: 18px; align-items: baseline; padding: 20px 4px 20px 0; text-decoration: none; transition: padding-left .2s ease; }
.ml-katalog a:hover { padding-left: 14px; }
.ml-katalog a:hover b { color: var(--perang); text-decoration: underline; text-underline-offset: 3px; text-decoration-thickness: 1px; }
.ml-katalog a:hover::before { content: "—"; position: absolute; left: -12px; top: 20px; color: var(--tembaga); }
.ml-kat-no { font-size: 15px; font-weight: 700; letter-spacing: .05em; color: var(--tembaga); }
.ml-kat-main { display: grid; gap: 4px; min-width: 0; }
.ml-kat-main b { font-size: 20px; font-weight: 700; line-height: 1.3; color: var(--dakwat); }
.ml-kat-main small { font-size: 16px; color: var(--dakwat-2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ml-kat-negeri { font-size: 16px; font-weight: 700; color: var(--dakwat); white-space: nowrap; }
@media (max-width: 599px) {
    .ml-katalog a { grid-template-columns: minmax(0, 1fr) auto; gap: 4px 12px; }
    .ml-kat-main { grid-column: 1 / -1; grid-row: 2; }
    .ml-kat-main small { white-space: normal; }
}
.ml-empty { color: var(--dakwat-2); }

/* ── Tentang: latar asal kelihatan semula, teks atas helaian kertas rata ── */
.ml-about { padding: clamp(40px, 7vw, 96px) 0; }
.ml-about-sheet { max-width: 760px; padding: clamp(28px, 5vw, 56px); background: var(--kertas); border-top: 4px solid var(--emas); }
.ml-about-lede { font-size: clamp(26px, 3.2vw, 38px); font-style: italic; font-weight: 500; line-height: 1.25; color: var(--dakwat); }
.ml-about-body { margin-top: 20px !important; font-size: 18px; color: var(--dakwat-2); max-width: 38em !important; }
.ml-about-body b { color: var(--dakwat); }
.ml-btn {
    display: inline-flex; align-items: center; min-height: 50px; margin-top: 28px; padding: 0 24px;
    background: var(--perang); color: #fff !important; font-size: 17px; font-weight: 700; text-decoration: none;
}
.ml-btn:hover { background: var(--perang-2); }

/* ── Kaki ── */
.ml-foot { background: var(--coklat); color: var(--kertas); border-top: 3px solid var(--emas); padding: 56px 0 calc(48px + var(--mw-tabbar-h, 78px)); font-size: 17px; }
@media (min-width: 900px) { .ml-foot { padding-bottom: 48px; } }
.ml-foot .ml-brand { color: var(--kertas) !important; }
.ml-foot .ml-brand em { color: var(--emas-terang); }
.ml-foot-grid { display: grid; grid-template-columns: 1.2fr 1fr 1.2fr; gap: 36px; }
.ml-foot p { margin-top: 12px !important; color: var(--kertas-2); max-width: 28ch !important; }
.ml-foot nav { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 20px; align-content: start; }
.ml-foot nav a { color: var(--kertas); text-decoration: none; }
.ml-foot nav a:hover, .ml-foot address a { color: var(--emas-terang); text-decoration: underline; text-underline-offset: 3px; }
.ml-foot address { font-style: normal; color: var(--kertas-2); line-height: 1.7; }
.ml-foot address b { color: var(--kertas); }
@media (max-width: 799px) { .ml-foot-grid { grid-template-columns: minmax(0, 1fr); } }

@media (prefers-reduced-motion: reduce) { .mw-landing * { transition: none !important; } }
</style>

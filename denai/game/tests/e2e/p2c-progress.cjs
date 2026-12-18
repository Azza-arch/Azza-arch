// P2c: the Kemajuan saya screen shows exactly the evaluated records. A synthetic profile is seeded (no real learner data).
// Usage: node tests/e2e/p2c-progress.cjs [SHOTS_DIR]
const { chromium } = require('playwright');
const { start } = require('./server.cjs');
const OUT = process.argv[2] || null;

let fails = 0; const ok = (c, name, info = '') => { console.log(`${c ? 'PASS' : 'FAIL'}  ${name}${info !== '' ? '  (' + info + ')' : ''}`); if (!c) fails++; };
const pad = n => String(n).padStart(2, '0'), d = new Date(), TODAY = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const back = n => { const t = new Date(d); t.setDate(t.getDate() - n); return `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`; };

let seq = 0;
const A = (skill, item, o = {}) => ({ item, skill, ok: true, attemptNo: 1, hint: false, band: 1, date: TODAY, ctx: 'seed:' + seq, source: 'live', seq: seq++, ...o });
const PROFILE = {
  v: 1, created: back(10),
  mastery: {
    // mahir: five latest first attempts all first-try, one band 3, two dates
    'NUM.RAT.OP': { skill: 'NUM.RAT.OP', levelAchieved: 'mahir', evidence: ['T1B1-1.2.1-01', 'T1B1-1.2.1-03', 'T1B1-1.2.1-06', 'T1B1-1.2.2-01', 'T1B1-1.2.2-02'].map((id, k) => A('NUM.RAT.OP', id, { band: [1, 2, 3, 2, 1][k], date: k < 2 ? back(2) : TODAY })) },
    // faham, then two wrong first attempts -> needsReview
    'ALG.LIN.EQ1': { skill: 'ALG.LIN.EQ1', levelAchieved: 'faham', evidence: [A('ALG.LIN.EQ1', 'T1B5-5.1.1-01'), A('ALG.LIN.EQ1', 'T1B5-5.1.1-02'), A('ALG.LIN.EQ1', 'T1B5-5.1.3-03', { band: 2 }), A('ALG.LIN.EQ1', 'T1B5-5.1.4-01', { ok: false, band: 2 }), A('ALG.LIN.EQ1', 'T1B5-5.1.3-04', { ok: false, band: 3 })] },
    // imported only -> mencuba, carried over
    'RAT.RATIO': { skill: 'RAT.RATIO', levelAchieved: 'mencuba', evidence: [A('RAT.RATIO', 'T1B3-3.1.2-01', { source: 'imported', hint: null, date: null, ctx: 'import' })] },
  },
  adventure: { rune: 0, streakDays: [], grove: { checkpoint: null, best: { time: 412, gems: 7, stars: 2, restored: true, date: TODAY }, runs: 3 }, legacyRecords: null },
  carried: { items: {}, tried: [] }, areas: { kids: null }, expansions: { addmath: null }, social: { consented: false, legacyLeaderboard: [] }, flags: { seenIntro: false }, migration: { at: TODAY, sources: [] }, seq,
};

(async () => {
  const { srv, url } = await start(0, 'peta=grove'); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] });
  for (const [name, viewport, touch] of [['phone-landscape-844x390', { width: 844, height: 390 }, true], ['phone-landscape-812x375', { width: 812, height: 375 }, true], ['desktop-1280x800', { width: 1280, height: 800 }, false]]) {
    const ctx = await b.newContext({ viewport, deviceScaleFactor: OUT ? 2 : 1, isMobile: touch, hasTouch: touch }); const page = await ctx.newPage(); const errors = [];
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); page.on('pageerror', e => errors.push('pageerror: ' + e.message));
    await page.goto(url); await page.evaluate(p => { localStorage.clear(); localStorage.setItem('denai-unified-v1', JSON.stringify(p)); }, PROFILE); await page.reload();
    await page.waitForSelector('[data-act=progress]', { timeout: 30000 });
    await page.click('[data-act=progress]'); await page.waitForSelector('[data-screen=progress]');
    const s = await page.evaluate(() => {
      const card = k => document.querySelector(`[data-skill="${k}"]`);
      const lv = k => card(k) && card(k).dataset.level;
      return { n: document.querySelectorAll('[data-skill]').length, rat: lv('NUM.RAT.OP'), lin: lv('ALG.LIN.EQ1'), ratio: lv('RAT.RATIO'), hcf: lv('NUM.HCF.LCM'),
        linReview: !!card('ALG.LIN.EQ1').querySelector('[data-needs-review]'), ratReview: !!card('NUM.RAT.OP').querySelector('[data-needs-review]'),
        carried: !!card('RAT.RATIO').querySelector('[data-carried]'), worlds: document.querySelectorAll('[data-world]').length, sum: !!document.querySelector('[data-summary]'),
        meter: card('NUM.RAT.OP').querySelector('[role=progressbar]').getAttribute('aria-valuenow'),
        due: (card('NUM.RAT.OP').querySelector('[data-review-due]') || {}).textContent || '',
        best: (document.querySelector('[data-best-time] b') || {}).textContent, runs: (document.querySelector('[data-runs] b') || {}).textContent,
        focus: document.activeElement && document.activeElement.id, hscroll: document.documentElement.scrollWidth > innerWidth + 1 };
    });
    ok(s.n === 15 && s.rat === 'mahir' && s.lin === 'faham' && s.ratio === 'mencuba' && s.hcf === 'belum', `${name}: levels shown as evaluated`, JSON.stringify([s.rat, s.lin, s.ratio, s.hcf]));
    ok(s.linReview && !s.ratReview, `${name}: review badge only where needsReview`);
    ok(s.carried, `${name}: imported evidence labelled as carried over (not counted)`);
    ok(s.worlds === 13 && s.sum, `${name}: a summary, then the 13 worlds by Tingkatan`);
    ok(s.meter === '3' && /Ulang kaji/.test(s.due), `${name}: meter and next review date`, s.due);
    ok(s.best === '6:52' && s.runs === '3', `${name}: adventure best time and runs`, `${s.best} ${s.runs}`);
    ok(s.focus === 'scr-title' && !s.hscroll, `${name}: focus on the heading, no horizontal scroll`);
    if (OUT) await page.screenshot({ path: `${OUT}/${name}-5-progress.png`, fullPage: false });
    await page.click('[data-act=back]'); await page.waitForSelector('[data-screen=title]');
    ok(await page.evaluate(() => document.activeElement && document.activeElement.dataset.act === 'progress'), `${name}: back returns to the title with focus on Kemajuan saya`);
    const stored = await page.evaluate(() => localStorage.getItem('denai-unified-v1'));
    ok(JSON.parse(stored).mastery['NUM.RAT.OP'].levelAchieved === 'mahir', `${name}: viewing changes nothing`);
    ok(errors.length === 0, `${name}: no console errors`, errors.slice(0, 2).join(' | '));
    await ctx.close();
  }
  // landscape only (Dec 2026): a phone held upright sees only the "Putar telefon" screen, which covers the whole game
  { const ctx = await b.newContext({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true }); const page = await ctx.newPage(); await page.goto(url); await page.waitForTimeout(800);
    const r = await page.evaluate(() => { const e = document.getElementById('rotate-hint'), b = e.getBoundingClientRect(); return { show: getComputedStyle(e).display !== 'none', full: b.width >= innerWidth - 1 && b.height >= innerHeight - 1, text: e.textContent }; });
    ok(r.show && r.full && /Putar telefon/.test(r.text), 'phone upright: the full "Putar telefon ke mendatar" screen covers the game', JSON.stringify(r)); await ctx.close(); }
  await b.close(); srv.close(); console.log(fails ? `\n${fails} FAILED` : '\nall passed'); process.exit(fails ? 1 : 0);
})();

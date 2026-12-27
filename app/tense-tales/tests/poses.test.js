const assert = require('assert');
const P = require('../src/stage/poses.js');
let passed = 0;
const test = (name, fn) => { fn(); passed += 1; console.log('ok', name); };
const LOOK = { x: 0, y: 0 };
const poses = Object.keys(P.POSES);

test('every pose and face is complete', () => {
  poses.forEach((n) => P.BODY.forEach((k) => assert.ok(Number.isFinite(P.POSES[n][k]), `${n}.${k}`)));
  Object.keys(P.FACES).forEach((n) => assert.deepStrictEqual(Object.keys(P.FACES[n]), Object.keys(P.FACES.calm), n));
});

test('no part jumps between any two poses', () => {
  poses.forEach((from) => poses.forEach((to) => {
    const body = P.createBody(); body.snap({ body: P.POSES[from], face: P.FACES.calm, look: LOOK });
    for (let i = 0; i < 90; i += 1) {
      const before = { ...body.value };
      body.step(1000 / 60, { body: P.POSES[to], face: P.FACES.shock, look: LOOK });
      P.BODY.forEach((k) => {
        const whole = Math.abs(P.POSES[to][k] - P.POSES[from][k]);
        assert.ok(Math.abs(body.value[k] - before[k]) <= whole * 0.17 + 0.01, `${from} to ${to}: ${k} moved ${body.value[k] - before[k]} of ${whole}`);
      });
    }
    P.BODY.forEach((k) => assert.ok(Math.abs(body.value[k] - P.POSES[to][k]) < 0.5, `${from} to ${to}: ${k} arrives`));
  }));
});

test('a planted foot does not skate', () => {
  Object.keys(P.GAITS).forEach((name) => {
    const cycle = P.GAITS[name].stride * 4; // drawing pixels travelled per full cycle
    for (let i = 0; i < 400; i += 1) {
      const a = i / 400; const b = (i + 1) / 400; const now = P.stride(name, a); const next = P.stride(name, b);
      [['flx', 'leftDown'], ['frx', 'rightDown']].forEach(([key, down]) => {
        if (now[down] && next[down]) assert.ok(Math.abs(next.body[key] + b * cycle - now.body[key] - a * cycle) < 1e-6, `${name} ${key} at ${a}`);
      });
      assert.ok(now.leftDown || now.rightDown, 'one foot is always down');
    }
  });
});

test('strides join up without a jump', () => {
  Object.keys(P.GAITS).forEach((name) => {
    for (let i = 0; i < 100; i += 1) {
      const a = P.stride(name, i / 100).body; const b = P.stride(name, (i + 1) / 100).body;
      P.BODY.forEach((k) => assert.ok(Math.abs(a[k] - b[k]) < (k === 'fla' || k === 'fra' ? 6 : 2.2), `${name} ${k} at ${i}: ${a[k]} ${b[k]}`));
    }
  });
});

test('chest space converts both ways', () => {
  poses.forEach((n) => { const v = P.POSES[n]; const p = P.fromChest(v, 70, 90); const q = P.toChest(v, p.x, p.y); assert.ok(Math.hypot(q.x - 70, q.y - 90) < 1e-9); });
});

test('hands have a known shape and wrists swing, then settle', () => {
  poses.concat(Object.keys(P.GAITS)).forEach((n) => { assert.strictEqual(P.handsOf(n).length, 2); P.handsOf(n).forEach((h) => assert.ok(['rest', 'fist', 'open', 'point'].includes(h), n)); });
  const body = P.createBody(); body.snap({ body: P.POSES.idle, face: P.FACES.calm, look: LOOK });
  let most = 0; let step = 0;
  for (let i = 0; i < 120; i += 1) { const was = body.value.wr; body.step(1000 / 60, { body: P.POSES.cheerB, face: P.FACES.joy, look: LOOK }); most = Math.max(most, Math.abs(body.value.wr)); step = Math.max(step, Math.abs(body.value.wr - was)); }
  assert.ok(most > 4 && most < 32, `swing ${most}`); assert.ok(step < 7, `step ${step}`); assert.ok(Math.abs(body.value.wr) < 0.5);
});

test('long frames stay stable', () => {
  const body = P.createBody();
  for (let i = 0; i < 40; i += 1) body.step(700, { body: P.POSES[poses[i % poses.length]], face: P.FACES.joy, look: LOOK, push: 14, quick: 21 });
  Object.values(body.value).forEach((v) => assert.ok(Math.abs(v) < 400));
});
test('props never bring hands of their own', () => {
  const props = require('fs').readFileSync(require('path').join(__dirname, '../src/stage/props.js'), 'utf8');
  const drawn = props.split('\n').filter((line) => /#ffd7b1/i.test(line) && !line.trim().startsWith('photo:')); // the selfie has faces
  assert.deepStrictEqual(drawn, [], 'skin colour in a prop draws a second pair of hands');
});
console.log(`${passed} passed`);

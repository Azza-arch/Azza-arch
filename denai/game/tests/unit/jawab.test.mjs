// Answer blocks (runtime/scenes/answers.js): a question gate and the boss ask in the world, not in a dialog. Every pack item a
// world asks can be blocks; the blocks fit the question gate's ground before its gate, far enough apart for their answers;
// tries follow the dialog's rule; and a standing player walks under a block but reaches it with a jump.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { WORLDS, levelLayout } from '../../src/world/levels/index.js';
import { ANS, choices, maxTries, blockXs } from '../../src/runtime/scenes/answers.js';
import { PL } from '../../src/runtime/player.js';

const items = fs.readdirSync('content').filter(f => f.endsWith('.json')).flatMap(f => JSON.parse(fs.readFileSync('content/' + f, 'utf8')).items || []);
const SKILLS = ['NUM.RAT.OP', 'NUM.HCF.LCM', 'RAT.RATIO', 'ALG.LIN.EQ1'];

test('every item of a world skill can be answer blocks, with one right block', () => {
  const used = items.filter(i => SKILLS.includes(i.skill)); assert.ok(used.length >= 30);
  used.forEach(it => { const c = choices(it); assert.ok(c && c.length >= 2, it.id); assert.equal(c.filter(o => o.v === it.answer).length, 1, it.id); });
  assert.equal(choices({ id: 'x', type: 'order', items: ['1', '2'], answer: ['1', '2'], hints: ['h'], why: 'w' }), null);   // other types: the dialog
});

test('tries as the dialog: 4 options 3 tries, 2 options (betul / salah) 1 try', () => { assert.equal(maxTries(4), 3); assert.equal(maxTries(2), 1); assert.equal(maxTries(3), 2); });

test('a standing player walks under a block; a jump knocks it', () => {
  const jump = PL.jumpV * PL.jumpV / (2 * PL.gRise);   // how high the body rises
  assert.ok(ANS.lift > 80 + 40, 'room to walk under'); assert.ok(80 + jump > ANS.lift + 30, 'a full jump reaches the block');
});

test('every question gate has room for four blocks between its ground start and its gate', () => {
  let n = 0;
  WORLDS.forEach((D, w) => D.LEVELS.forEach(l => {
    levelLayout(w, l).things.filter(t => t.k === 'qgate').forEach(t => {
      n++; const p = t.part, gateX = p.x1 - 128, xs = blockXs(4, p.x0 + 64, gateX - 32);
      assert.equal(p.kind, 's', `D${w + 1} L${l.n}: on ground`);
      assert.ok(xs[0] - 32 >= p.x0 + 32 && xs[3] + 32 <= gateX - 16, `D${w + 1} L${l.n}: blocks on the ground, clear of the gate`);
      assert.ok(xs[1] - xs[0] >= ANS.wrap + 8, `D${w + 1} L${l.n}: answers do not run into each other`);
    });
  }));
  assert.ok(n >= 19, `${n} gates`);
});

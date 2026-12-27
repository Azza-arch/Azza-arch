const assert = require('assert');
const beats = require('../src/data/beats.js');
const stories = require('../src/data/stories.js');
const engine = require('../src/grammar/grammarEngine.js');
const subjects = require('../src/data/subjects.js');
let passed = 0; let failed = 0;
function test(name, fn) { try { fn(); passed += 1; console.log(`PASS  ${name}`); } catch (error) { failed += 1; console.log(`FAIL  ${name}`); console.log(`      ${error.message}`); } }
const TENSES = ['pastSimple', 'presentSimple', 'futureSimple'];
Object.keys(beats.stories).forEach((id) => {
  const panels = stories[id].panels.slice().sort((a, b) => a.order - b.order);
  test(`${id}: one beat per panel`, () => assert.strictEqual(beats.stories[id].length, panels.length));
  panels.forEach((panel, i) => {
    test(`${id} beat ${i + 1}: action cards have one right answer and a reason for each other`, () => {
      const cards = beats.actionsFor(id, i);
      assert.strictEqual(cards.filter((c) => c.right).length, 1);
      assert.strictEqual(new Set(cards.map((c) => c.act)).size, cards.length);
      cards.filter((c) => !c.right).forEach((c) => assert.ok(c.hint));
    });
    TENSES.forEach((tense) => {
      const right = engine.getVerbForm({ verbId: panel.verbId, tense, subject: subjects[panel.subjectId] });
      test(`${id} beat ${i + 1} ${tense}: verb cards agree with the grammar engine`, () => {
        const cards = beats.verbsFor(id, i, tense);
        assert.strictEqual(cards.length, 3);
        assert.deepStrictEqual(cards.filter((c) => c.right).map((c) => c.text), [right]);
        assert.strictEqual(new Set(cards.map((c) => c.text)).size, 3);
        cards.filter((c) => !c.right).forEach((c) => { assert.notStrictEqual(c.text, right); assert.ok(c.hint); });
      });
      test(`${id} beat ${i + 1} ${tense}: sentence keeps its verb and time`, () => {
        const s = beats.sentenceFor(id, i, tense);
        assert.strictEqual(s.time + s.before + s.verb + s.after, s.full);
        assert.strictEqual(s.verb, right);
        assert.ok(/^(Yesterday|Every day|Tomorrow), (she|he|Aina|Amir|the boy|the children) .+\.$/.test(s.full), s.full);
      });
    });
  });
});
const words = (id, i, tense) => beats.verbsFor(id, i, tense).filter((c) => !c.right).map((c) => c.text);
test('every story has beats', () => assert.deepStrictEqual(Object.keys(beats.stories).sort(), Object.keys(stories).filter((k) => stories[k].panels).sort()));
test('read and put on: the past looks like the base form, so the third card is a real mistake', () => {
  assert.deepStrictEqual(words('reading-under-the-tree', 2, 'pastSimple'), ['reads', 'readed']);
  assert.deepStrictEqual(words('reading-under-the-tree', 2, 'presentSimple'), ['read', 'reading']);
  assert.deepStrictEqual(words('getting-ready', 1, 'pastSimple'), ['puts on', 'putted on']);
  assert.deepStrictEqual(words('getting-ready', 1, 'presentSimple'), ['put on', 'putting on']);
});
test('the kitchen verbs: every spelling a child may meet', () => {
  assert.deepStrictEqual(words('cooking-together', 0, 'presentSimple').concat(words('cooking-together', 2, 'presentSimple')).filter((w) => /sss|ing$/.test(w) && !/^(washing|cooking)$/.test(w)), []);
  ['pastSimple', 'presentSimple'].forEach((tense) => assert.ok(!words('cooking-together', 1, tense).includes('cuting')));
  assert.ok(words('cooking-together', 1, 'pastSimple').includes('cutted')); assert.ok(words('cooking-together', 3, 'pastSimple').includes('eated'));
});
test('the future: will and the base form, against will + s and another time', () => {
  assert.deepStrictEqual(words('climbing-the-tree', 0, 'futureSimple'), ['will carries', 'carried']);
  assert.deepStrictEqual(words('reading-under-the-tree', 2, 'futureSimple'), ['will reads', 'reads']);
  assert.deepStrictEqual(words('the-new-phone', 3, 'futureSimple'), ['will cheered', 'cheer']);
  assert.strictEqual(beats.askFor('climbing-the-tree', 0, 'futureSimple'), 'What will happen first?');
  assert.strictEqual(beats.askFor('climbing-the-tree', 3, 'futureSimple'), 'How will it end?');
});
test('the children cheer: no -s, and the hint talks about two children', () => {
  const cards = beats.verbsFor('the-new-phone', 3, 'presentSimple');
  assert.strictEqual(cards.find((c) => c.right).text, 'cheer');
  assert.match(cards.find((c) => c.text === 'cheers').hint, /two children/);
});
console.log(`\n${passed} passed, ${failed} failed`); process.exit(failed === 0 ? 0 : 1);

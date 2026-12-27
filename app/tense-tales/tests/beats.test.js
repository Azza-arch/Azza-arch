const assert = require('assert');
const beats = require('../src/data/beats.js');
const stories = require('../src/data/stories.js');
const engine = require('../src/grammar/grammarEngine.js');
const subjects = require('../src/data/subjects.js');
let passed = 0; let failed = 0;
function test(name, fn) { try { fn(); passed += 1; console.log(`PASS  ${name}`); } catch (error) { failed += 1; console.log(`FAIL  ${name}`); console.log(`      ${error.message}`); } }
const TENSES = ['pastSimple', 'presentSimple'];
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
        assert.ok(/^(Yesterday|Every day), (she|he|Aina|Amir) .+\.$/.test(s.full), s.full);
      });
    });
  });
});
console.log(`\n${passed} passed, ${failed} failed`); process.exit(failed === 0 ? 0 : 1);

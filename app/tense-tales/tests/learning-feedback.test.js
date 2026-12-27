const assert = require('assert');
const feedback = require('../src/gameplay/learningFeedback.js');
const stories = require('../src/data/stories.js');
const wordOrder = require('../src/gameplay/wordOrder.js');
let passed = 0; let failed = 0;
function test(name, fn) { try { fn(); passed += 1; console.log(`PASS  ${name}`); } catch (error) { failed += 1; console.log(`FAIL  ${name}`); console.log(`      ${error.message}`); } }
test('comparison generates the exact form for all three times', () => {
  const result = feedback.comparison(stories['doing-homework'].wordChallenge, 'presentSimple');
  assert.strictEqual(result.selected.sentence, 'Aina writes with a pencil.');
  assert.deepStrictEqual(result.others.map((o) => o.sentence), ['Aina will write with a pencil.', 'Aina wrote with a pencil.']);
  assert.strictEqual(result.selected.subject, 'Aina');
  assert.strictEqual(result.selected.verb, 'writes');
});
test('a right two-word verb is not called wrong', () => {
  [['pastSimple', ['Amir', 'picked', 'up', 'books', 'the']], ['futureSimple', ['Amir', 'will', 'pick', 'up', 'books', 'the']]].forEach(([tense, words]) => {
    assert.match(feedback.wordHint(stories['climbing-the-tree'].wordChallenge, tense, words, wordOrder.tokenize, 1).title, /subject and verb are right/);
  });
  assert.match(feedback.wordHint(stories['climbing-the-tree'].wordChallenge, 'futureSimple', ['Amir', 'pick', 'will', 'up', 'the', 'books'], wordOrder.tokenize, 1).title, /action after the subject/);
});
test('word hint identifies a missing subject first', () => {
  const result = feedback.wordHint(stories['climbing-the-tree'].wordChallenge, 'pastSimple', ['picked', 'Amir', 'up'], wordOrder.tokenize, 1);
  assert.match(result.body, /“Amir” first/);
});
test('word hint identifies the tense verb after a correct subject', () => {
  const result = feedback.wordHint(stories['climbing-the-tree'].wordChallenge, 'pastSimple', ['Amir', 'up', 'picked', 'the'], wordOrder.tokenize, 1);
  assert.match(result.body, /“picked up”/);
  assert.match(result.body, /Past Simple/);
});
test('story hints become more specific across attempts', () => {
  const story = stories['the-new-phone'];
  assert.notStrictEqual(feedback.storyHint(story, 1).body, feedback.storyHint(story, 3).body);
  assert.match(feedback.storyHint(story, 3).body, /Holds the phone/);
  assert.match(feedback.storyHint(story, 3).body, /Children cheer/);
});
console.log(`\n${passed} passed, ${failed} failed`); process.exit(failed === 0 ? 0 : 1);

(function () {
  var times = (typeof module !== 'undefined' && module.exports) ? require('../data/times.js') : window.TenseTales.data.times;
  var builder, catalog;
  if (typeof module !== 'undefined' && module.exports) {
    builder = require('../grammar/sentenceBuilder.js');
    catalog = require('../grammar/verbCatalog.js');
  } else {
    builder = window.TenseTales.grammar.sentenceBuilder;
    catalog = window.TenseTales.grammar.verbCatalog;
  }

  // Three rounds in five are about the chosen time; the other two times get one each.
  function tenseForRound(tense, round) { var all = times.from(tense); return round % 2 === 0 ? tense : all[1 + ((round - 1) / 2) % 2]; }
  function unique(values) { return values.filter(function (value, index, list) { return value && list.indexOf(value) === index; }); }
  function deterministicShuffle(values, seed) {
    var result = values.slice();
    for (var i = result.length - 1; i > 0; i -= 1) {
      var j = Math.abs((seed + i * 17) % (i + 1));
      var temp = result[i]; result[i] = result[j]; result[j] = temp;
    }
    return result;
  }
  function verbQuestion(story, tense) {
    var panel = story.wordChallenge;
    var answer = builder.resolvePanelSentence(panel, tense);
    var alternate = builder.resolvePanelSentence(panel, tense === 'pastSimple' ? 'presentSimple' : 'pastSimple');
    var verb = catalog[panel.verbId];
    var options = unique([answer.verbForm, alternate.verbForm, verb.base, verb.thirdPerson, verb.past, verb.ing || verb.base + 'ing']).slice(0, 3);
    if (tense === 'futureSimple') options = [answer.verbForm, 'will ' + verb.thirdPerson, alternate.verbForm === verb.base ? verb.thirdPerson : alternate.verbForm];
    if (options.length < 3) options.push('will ' + verb.base);
    return {
      type: 'verbChoice', storyId: story.id, panelId: panel.panelId,
      prompt: answer.sentence.replace(answer.verbForm, '_____'),
      answer: answer.verbForm,
      options: deterministicShuffle(unique(options).slice(0, 3), story.level + times.ORDER.indexOf(tense) * 3),
      explanation: times.of(tense).name + ' shows ' + times.of(tense).shows + '.' + (tense === 'futureSimple' ? ' After “will”, the verb never changes.' : ''),
    };
  }
  function timeQuestion(story, tense) {
    var panel = story.wordChallenge;
    var resolved = builder.resolvePanelSentence(panel, tense);
    return {
      type: 'timeSort', storyId: story.id, panelId: panel.panelId,
      prompt: resolved.sentence,
      answer: tense,
      options: times.ORDER.slice(),
      explanation: '“' + resolved.verbForm + '” is the ' + times.of(tense).name + ' form.',
    };
  }
  function queue(stories, tense, mastery, errors) {
    return Object.keys(stories).map(function (id) {
      var story = stories[id];
      var branch = mastery && mastery[tense];
      var mastered = branch && branch.storyOrder && branch.wordOrder && branch.storyOrder[story.level] && branch.wordOrder[story.level]
        && branch.storyOrder[story.level].mastered && branch.wordOrder[story.level].mastered;
      var errorCount = errors && errors[tense] && errors[tense][id] ? errors[tense][id].total : 0;
      return { story: story, weight: errorCount * 10 + (mastered ? 0 : 5) + (10 - story.level) / 20 };
    }).sort(function (a, b) { return b.weight - a.weight; }).map(function (item) { return item.story; });
  }
  var api = { tenseForRound: tenseForRound, verbQuestion: verbQuestion, timeQuestion: timeQuestion, queue: queue };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.TenseTales.gameplay.practiceEngine = api;
})();

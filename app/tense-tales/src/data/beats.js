// What the player chooses in a Time Machine story: the actions in order, what
// is wrong with picking one too early, and the verb forms offered each time.
// The right form always comes from the grammar engine, never from this file.
(function () {
  var isNode = typeof module !== 'undefined' && module.exports;
  var engine = isNode ? require('../grammar/grammarEngine.js') : window.TenseTales.grammar.engine;
  var verbs = isNode ? require('../grammar/verbCatalog.js') : window.TenseTales.grammar.verbCatalog;
  var subjects = isNode ? require('./subjects.js') : window.TenseTales.data.subjects;
  var stories = isNode ? require('./stories.js') : window.TenseTales.data.stories;
  var builder = isNode ? require('../grammar/sentenceBuilder.js') : window.TenseTales.grammar.sentenceBuilder;

  var TIME = { pastSimple: 'Yesterday', presentSimple: 'Every day' };

  var Beats = {
    'climbing-the-tree': [
      { act: 'carry', card: 'carry the books', ask: 'What happened first?',
        tooEarly: { pickUp: 'There are no books on the ground yet.', give: 'Amir has no books to give yet.' } },
      { act: 'drop', card: 'drop the books', ask: 'What happened next?',
        misspelt: 'droped', misspeltHint: 'Nearly! “Drop” doubles its p before -ed.',
        tooEarly: { give: 'Amir has no books to give yet.', pickUp: 'There are no books on the ground yet.' } },
      { act: 'pickUp', card: 'pick up the books', ask: 'What happened next?',
        tooEarly: { carry: 'Aina is not holding the books. They fell.', give: 'Amir has to get the books first.' } },
      { act: 'give', card: 'give the books to Aina', ask: 'How did it end?',
        misspelt: 'gived', misspeltHint: '“Give” does not take -ed. The middle of the word changes.',
        tooEarly: { carry: 'Aina is not holding the books yet.', drop: 'Aina has nothing to drop.' } },
    ],
  };

  function panelsOf(storyId) {
    return stories[storyId].panels.slice().sort(function (a, b) { return a.order - b.order; });
  }
  function capital(text) { return text.charAt(0).toUpperCase() + text.slice(1); }

  // Action cards for a beat: the right one plus the ones that come too early.
  function actionsFor(storyId, index) {
    var beats = Beats[storyId];
    var acts = [beats[index].act].concat(Object.keys(beats[index].tooEarly));
    return acts.map(function (act) {
      var source = beats.find(function (b) { return b.act === act; });
      return { act: act, label: source.card, right: act === beats[index].act, hint: beats[index].tooEarly[act] || '' };
    });
  }

  // Three verb cards: the right form and two mistakes pupils really make.
  function verbsFor(storyId, index, tense) {
    var beat = Beats[storyId][index];
    var panel = panelsOf(storyId)[index];
    var verb = verbs[panel.verbId];
    var right = engine.getVerbForm({ verbId: panel.verbId, tense: tense, subject: subjects[panel.subjectId] });
    var choices = [{ text: right, right: true, kind: 'right', hint: '' }];
    if (tense === 'pastSimple') {
      choices.push({ text: verb.thirdPerson, right: false, kind: 'otherTime', hint: '“' + capital(verb.thirdPerson) + '” is for every day. The dial says yesterday.' });
      choices.push(beat.misspelt
        ? { text: beat.misspelt, right: false, kind: 'notAWord', hint: beat.misspeltHint }
        : { text: verb.base, right: false, kind: 'noTime', hint: '“' + capital(verb.base) + '” has no time in it. Yesterday needs the past form.' });
    } else {
      choices.push({ text: verb.past, right: false, kind: 'otherTime', hint: '“' + capital(verb.past) + '” already happened. The dial says every day.' });
      choices.push({ text: verb.base, right: false, kind: 'noTime', hint: 'Only one person does it, so the verb needs an -s.' });
    }
    return choices;
  }

  // "Yesterday, she ___ the books." split around the gap.
  function sentenceFor(storyId, index, tense) {
    var panel = panelsOf(storyId)[index];
    var resolved = builder.resolvePanelSentence(panel, tense);
    var subject = /^(She|He|They|We|You|It|The )/.test(resolved.sentence)
      ? resolved.sentence.charAt(0).toLowerCase() + resolved.sentence.slice(1)
      : resolved.sentence;
    var at = subject.indexOf(resolved.verbForm, resolved.subject.text.length);
    return {
      time: TIME[tense], before: ', ' + subject.slice(0, at), verb: resolved.verbForm, after: subject.slice(at + resolved.verbForm.length),
      full: TIME[tense] + ', ' + subject,
    };
  }

  var api = { TIME: TIME, stories: Beats, has: function (id) { return Boolean(Beats[id]); }, actionsFor: actionsFor, verbsFor: verbsFor, sentenceFor: sentenceFor };
  if (isNode) module.exports = api;
  else window.TenseTales.data.beats = api;
})();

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

  var times = isNode ? require('./times.js') : window.TenseTales.data.times;
  var TIME = times.each(function (tense) { return times.of(tense).time; });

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
    'reading-under-the-tree': [
      { act: 'walk', card: 'walk toward the tree', ask: 'What happened first?',
        tooEarly: { read: 'He is far from the tree, and he has no book yet.', close: 'He has no book to close yet.' } },
      { act: 'hold', card: 'hold the book', ask: 'What happened next?',
        misspelt: 'holded', misspeltHint: '“Hold” does not take -ed. The middle of the word changes.',
        tooEarly: { read: 'The book is still on the ground.', close: 'The book is still on the ground.' } },
      { act: 'read', card: 'read the book', ask: 'What happened next?',
        misspelt: 'readed', misspeltHint: '“Read” does not take -ed. It looks the same in the past, but it sounds like “red”.',
        sameNowHint: 'One person does it every day, so “read” needs an -s.',
        tooEarly: { close: 'The book is already closed. He has not read it.', walk: 'He is already at the tree.' } },
      { act: 'close', card: 'close the book', ask: 'How did it end?',
        tooEarly: { walk: 'He is sitting under the tree already.', hold: 'The book is in his hands already.' } },
    ],
    'the-new-phone': [
      { act: 'hold', card: 'hold a phone', ask: 'What happened first?',
        misspelt: 'holded', misspeltHint: '“Hold” does not take -ed. The middle of the word changes.',
        tooEarly: { look: 'There is no phone to look at yet.', show: 'There is no phone to show yet.' } },
      { act: 'look', card: 'look at the phone', ask: 'What happened next?',
        tooEarly: { show: 'The screen is still dark. There is nothing to show.', cheer: 'Nothing exciting is on the screen yet.' } },
      { act: 'show', card: 'show Aina the phone', ask: 'What happened next?',
        tooEarly: { cheer: 'Aina has not seen the phone yet.', hold: 'He is already holding the phone.' } },
      { act: 'cheer', card: 'cheer', ask: 'How did it end?',
        misspelt: 'cheerd', misspeltHint: 'Nearly! Add -ed, not just -d.',
        tooEarly: { hold: 'He is already holding the phone.', look: 'They have both seen the phone already.' } },
    ],
    'getting-ready': [
      { act: 'pickUp', card: 'pick up the backpack', ask: 'What happened first?',
        tooEarly: { putOn: 'The backpack is still on the ground.', leave: 'His backpack is still on the ground.' } },
      { act: 'putOn', card: 'put on the backpack', ask: 'What happened next?',
        misspelt: 'putted on', misspeltHint: '“Put” does not take -ed. It stays the same in the past.',
        sameNowHint: 'One person does it every day, so “put” needs an -s.',
        tooEarly: { take: 'His hands are full. The backpack goes on first.', leave: 'The backpack is not on his back yet.' } },
      { act: 'take', card: 'take the keys', ask: 'What happened next?',
        misspelt: 'taked', misspeltHint: '“Take” does not take -ed. The middle of the word changes.',
        tooEarly: { leave: 'The keys are still on the hook.', pickUp: 'The backpack is already on his back.' } },
      { act: 'leave', card: 'leave the house', ask: 'How did it end?',
        misspelt: 'leaved', misspeltHint: '“Leave” does not take -ed. It becomes a new word.',
        tooEarly: { pickUp: 'The backpack is already on his back.', take: 'The keys are already in his hand.' } },
    ],
    'doing-homework': [
      { act: 'open', card: 'open the laptop', ask: 'What happened first?',
        tooEarly: { read: 'Look at the list on the wall. The laptop is number 1.', write: 'Look at the list on the wall. The laptop is number 1.' } },
      { act: 'read', card: 'read the book', ask: 'What happened next?',
        misspelt: 'readed', misspeltHint: '“Read” does not take -ed. It looks the same in the past, but it sounds like “red”.',
        sameNowHint: 'One person does it every day, so “read” needs an -s.',
        tooEarly: { write: 'She has to read first. Then she knows what to write.', close: 'The paper in the folder is still empty.' } },
      { act: 'write', card: 'write with a pencil', ask: 'What happened next?',
        misspelt: 'writed', misspeltHint: '“Write” does not take -ed. The middle of the word changes.',
        tooEarly: { close: 'The paper in the folder is still empty.', open: 'The laptop is already open.' } },
      { act: 'close', card: 'close the folder', ask: 'How did it end?',
        tooEarly: { open: 'The laptop is already open.', read: 'She has read the book already.' } },
    ],
    'cooking-together': [
      { act: 'wash', card: 'wash the vegetables', ask: 'What happened first?',
        tooEarly: { cut: 'Look at the mud! The vegetables are not clean yet.', cook: 'The pot is empty.' } },
      { act: 'cut', card: 'cut the vegetables', ask: 'What happened next?',
        misspelt: 'cutted', misspeltHint: '“Cut” does not take -ed. It looks the same in the past.',
        sameNowHint: 'One person does it every day, so “cut” needs an -s.',
        tooEarly: { cook: 'The pot is still empty.', eat: 'There is nothing on the spoon yet.' } },
      { act: 'cook', card: 'cook the soup', ask: 'What happened next?',
        tooEarly: { eat: 'There is nothing on the spoon yet.', wash: 'The vegetables are clean and cut already.' } },
      { act: 'eat', card: 'eat the soup', ask: 'How did it end?',
        misspelt: 'eated', misspeltHint: '“Eat” does not take -ed. It becomes a new word.',
        tooEarly: { cook: 'The soup is ready already.', wash: 'The vegetables are in the soup already.' } },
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
    var many = subjects[panel.subjectId].number === 'plural';
    var now = many ? verb.base : verb.thirdPerson;
    var choices = [{ text: right, right: true, kind: 'right', hint: '' }];
    function wrong(text, kind, hint) { choices.push({ text: text, right: false, kind: kind, hint: hint }); }
    if (tense === 'pastSimple') {
      wrong(now, 'otherTime', '“' + capital(now) + '” is for every day. The dial says yesterday.');
      if (beat.misspelt) wrong(beat.misspelt, 'notAWord', beat.misspeltHint);
      else wrong(verb.base, 'noTime', '“' + capital(verb.base) + '” has no time in it. Yesterday needs the past form.');
    } else if (tense === 'futureSimple') {
      wrong('will ' + (many ? verb.past : verb.thirdPerson), 'wrongWho', 'After “will”, the verb never changes: “' + right + '”.');
      // Half the time the other card is from yesterday, half from every day.
      if (index % 2 === 0 && verb.past !== verb.base) wrong(verb.past, 'otherTime', '“' + capital(verb.past) + '” already happened. The dial says tomorrow.');
      else wrong(now, 'otherTime', '“' + capital(now) + '” is for every day. The dial says tomorrow.');
    } else {
      // "Read" and "put on" look the same in the past as with no ending at all.
      var same = verb.past === verb.base;
      var ing = verb.ing || verb.base + 'ing';
      wrong(verb.past, 'otherTime', same ? beat.sameNowHint : '“' + capital(verb.past) + '” already happened. The dial says every day.');
      if (many) wrong(verb.thirdPerson, 'wrongWho', 'There are two children, so the verb has no -s.');
      else if (same) wrong(ing, 'wrongWho', '“' + capital(ing) + '” cannot stand alone. It needs “is” in front of it.');
      else wrong(verb.base, 'noTime', 'Only one person does it, so the verb needs an -s.');
    }
    return choices;
  }

  function askFor(storyId, index, tense) {
    var ask = Beats[storyId][index].ask;
    if (tense === 'presentSimple') return ask.replace('happened', 'happens').replace('did it end', 'does it end');
    if (tense === 'futureSimple') return ask.replace('happened', 'will happen').replace('did it end', 'will it end');
    return ask;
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

  var api = { TIME: TIME, stories: Beats, has: function (id) { return Boolean(Beats[id]); }, askFor: askFor, actionsFor: actionsFor, verbsFor: verbsFor, sentenceFor: sentenceFor };
  if (isNode) module.exports = api;
  else window.TenseTales.data.beats = api;
})();

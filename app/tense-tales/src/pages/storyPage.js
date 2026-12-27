// The Time Machine story: choose what happened, choose the verb that fits the
// dial, and watch the cast act it out. Two rounds per story, one per tense.
(function () {
  var REST = 25000; // ms without a tap before Amir dozes off
  var els = {};
  var stage; var dial; var acts; var clock;
  var beats; var story; var storyId;
  var tense; var round; var beatIndex; var misses; var firstTry; var frames;
  var busy = false;
  var run = 0;
  var restTimer = null;

  var other = function (t) { return t === 'pastSimple' ? 'presentSimple' : 'pastSimple'; };
  var sfx = function (name) { window.TenseTales.stage.sfx.play(name); };
  var flow = function () { return window.TenseTales.gameplay.appFlow; };

  function cache() {
    if (els.shell) return;
    ['shell', 'title', 'stage', 'dial', 'caption', 'film', 'prompt', 'hint', 'cards', 'end', 'skip'].forEach(function (name) { els[name] = document.getElementById('ts-' + name); });
    document.getElementById('ts-back').addEventListener('click', close);
    els.skip.addEventListener('click', function () { clock.rate = 14; window.TenseTales.utils.audioManager.stopNarration(); });
    els.dial.addEventListener('click', turnDial);
    document.addEventListener('keydown', function (event) {
      if (els.shell.hidden || event.ctrlKey || event.metaKey || event.altKey || !/^[1-3]$/.test(event.key)) return;
      if (!document.getElementById('learning-help').hidden) return;
      var card = els.cards.children[Number(event.key) - 1];
      if (card) card.click();
    });
    ['pointerdown', 'keydown'].forEach(function (type) { els.shell.addEventListener(type, wake); });
  }

  // Everything after an `await` checks this, so leaving mid-scene is safe.
  function alive(token) { return token === run; }

  function shuffle(list) {
    var copy = list.slice();
    for (var i = copy.length - 1; i > 0; i -= 1) { var j = Math.floor(Math.random() * (i + 1)); var t = copy[i]; copy[i] = copy[j]; copy[j] = t; }
    return copy;
  }

  // ---- idle life ----
  function rest() {
    clearTimeout(restTimer);
    restTimer = setTimeout(function () {
      if (busy || stage.books.some(function (b) { return b.holder === 'amir'; })) return;
      stage.actors.amir.pose = 'doze'; stage.actors.amir.mood = 'asleep'; stage.actors.amir.quick = 5; els.stage.classList.add('is-dozing');
    }, REST);
  }
  function wake() {
    if (els.stage.classList.contains('is-dozing')) {
      els.stage.classList.remove('is-dozing');
      Object.assign(stage.actors.amir, { pose: 'startle', mood: 'shock', quick: 0 });
      stage.hop('amir', 5, 240).then(function () { if (stage.actors.amir.pose === 'startle') Object.assign(stage.actors.amir, { pose: 'idle', mood: 'happy' }); });
    }
    rest();
  }

  // ---- text ----
  function say(text, focus) {
    els.prompt.textContent = text;
    if (focus !== false) els.prompt.focus({ preventScroll: true });
  }
  function hint(text) { els.hint.textContent = text || ''; }
  function caption(filled) {
    var parts = window.TenseTales.data.beats.sentenceFor(storyId, beatIndex, tense);
    els.caption.textContent = '';
    var time = document.createElement('b'); time.textContent = parts.time;
    var verb = document.createElement('mark'); verb.className = filled ? 'is-filled' : 'is-gap'; verb.textContent = filled ? parts.verb : '\u00a0';
    if (!filled) verb.setAttribute('aria-label', 'blank');
    els.caption.append(time, parts.before, verb, parts.after);
    els.caption.hidden = false;
    return parts.full;
  }
  // Holds the caption's place, and the time, while the player picks an action.
  function openCaption() {
    var time = document.createElement('b'); time.textContent = window.TenseTales.data.beats.TIME[tense];
    els.caption.textContent = ''; els.caption.append(time, ' …'); els.caption.hidden = false;
  }
  function narrate(text) {
    // Some browsers never report the end of speech, so do not wait for ever.
    return Promise.race([window.TenseTales.utils.audioManager.speak(text), new Promise(function (r) { setTimeout(r, 5000); })]);
  }

  // ---- cards ----
  function showCards(kind, choices, onPick) {
    els.cards.textContent = '';
    els.cards.className = 'ts-cards is-' + kind;
    shuffle(choices).forEach(function (choice) {
      var button = document.createElement('button');
      button.type = 'button'; button.className = 'ts-card'; button.textContent = choice.text || choice.label;
      button.dataset.right = String(choice.right);
      // The cast watches the card you are thinking about.
      ['pointerenter', 'pointerdown', 'focus'].forEach(function (type) { button.addEventListener(type, function () { watch(button); }); });
      if (kind === 'actions') {
        button.dataset.act = choice.act;
        var notice = function () { if (!busy) { var who = acts.actorFor(choice.act); if (stage.actors[who].pose !== 'doze') stage.squash(who, 260, 0.06); } };
        button.addEventListener('pointerenter', notice);
      }
      button.addEventListener('click', function () { if (!busy && !button.disabled) onPick(choice, button); });
      els.cards.appendChild(button);
    });
  }
  function watch(node) {
    var box = els.stage.getBoundingClientRect(); var at = node.getBoundingClientRect();
    stage.state.attention = { x: (at.left + at.width / 2 - box.left - box.width / 2) / box.height * 100, y: (box.bottom - at.top) / box.height * 100 - 9 };
    var until = clock.time + 2600; stage.state.attention.until = until;
    var token = run;
    clock.wait(2600).then(function () { if (token === run && stage.state.attention && stage.state.attention.until === until) stage.state.attention = null; });
  }
  function lock(on) { busy = on; stage.state.resting = !on; stage.state.attention = null; els.cards.classList.toggle('is-busy', on); }

  // ---- film strip ----
  function buildFilm() {
    els.film.textContent = ''; frames = [];
    for (var i = 0; i < 4; i += 1) {
      var item = document.createElement('li'); item.className = 'ts-frame'; item.setAttribute('aria-label', 'Picture ' + (i + 1) + ', empty');
      els.film.appendChild(item); frames.push(item);
    }
  }
  function markFrame() { frames.forEach(function (f, i) { f.classList.toggle('is-now', i === beatIndex); }); }
  function develop(index, picture) {
    var frame = frames[index];
    var verb = window.TenseTales.data.beats.sentenceFor(storyId, index, tense).verb;
    frame.textContent = '';
    if (picture) { var view = document.createElement('span'); view.className = 'ts-photo'; view.appendChild(picture); frame.appendChild(view); }
    var label = document.createElement('span'); label.className = 'ts-frame-verb'; label.textContent = verb;
    frame.appendChild(label);
    frame.setAttribute('aria-label', 'Picture ' + (index + 1) + ', ' + verb);
    frame.classList.remove('is-new'); void frame.offsetWidth; frame.classList.add('is-filled', 'is-new');
    sfx('shutter');
  }

  // ---- the game ----
  function startRound() {
    beatIndex = 0; misses = 0; firstTry = 0;
    dial.set(tense);
    els.dial.classList.remove('is-ready'); els.dial.disabled = true;
    buildFilm(); acts.setup(beats[0].act);
    if (round === 1) askAction(); else askVerb();
  }

  function askAction() {
    lock(false); markFrame(); hint(''); openCaption();
    say(tense === 'pastSimple' ? beats[beatIndex].ask : beats[beatIndex].ask.replace('happened', 'happens').replace('did it end', 'does it end'));
    showCards('actions', window.TenseTales.data.beats.actionsFor(storyId, beatIndex), pickAction);
    rest();
  }

  async function pickAction(choice, button) {
    var token = run;
    lock(true); hint('');
    if (choice.right) {
      sfx('pick'); button.classList.add('is-right');
      await stage.squash(acts.actorFor(choice.act), 260, 0.1);
      if (alive(token)) askVerb();
      return;
    }
    beatMiss();
    await acts.tryTooEarly(choice.act);
    if (!alive(token)) return;
    acts.setup(beats[beatIndex].act);
    button.disabled = true; hint(choice.hint); lock(false); rest();
  }

  var beatMissed = false;
  function beatMiss() { misses += 1; beatMissed = true; }

  function askVerb() {
    lock(false); markFrame(); hint(''); caption(false);
    if (round === 2) beatMissed = false;
    say('Choose the verb that fits the dial.');
    showCards('verbs', window.TenseTales.data.beats.verbsFor(storyId, beatIndex, tense), pickVerb);
    rest();
  }

  async function pickVerb(choice, button) {
    var token = run;
    lock(true); hint('');
    if (choice.right) { button.classList.add('is-right'); await perform(token); return; }

    beatMiss();
    var act = beats[beatIndex].act;
    var who = acts.actorFor(act);
    if (choice.kind === 'otherTime') {
      // The scene starts, the dial jams, and time runs backwards.
      stage.record(true);
      acts.play(act);
      await clock.wait(act === 'drop' ? 900 : 700);
      if (!alive(token)) return;
      // Stop everyone exactly where they are.
      clock.cancel(); stage.record(false); stage.restore(stage.snapshot());
      els.stage.classList.add('is-jammed');
      await dial.jam(tense);
      if (!alive(token)) return;
      els.stage.classList.remove('is-jammed');
      await stage.rewind();
    } else if (choice.kind === 'noTime') {
      // A toy with no spring in it: one twitch, then nothing.
      await acts.limp(who);
    } else {
      button.classList.add('is-crumbling'); sfx('trip');
      await acts.puzzle(who);
    }
    if (!alive(token)) return;
    acts.setup(act);
    button.disabled = true; hint(choice.hint); lock(false); rest();
  }

  async function perform(token) {
    var act = beats[beatIndex].act;
    var picture = null;
    var full = caption(true);
    sfx('right');
    var voice = narrate(full);
    await acts.play(act, function () { picture = stage.photo(); });
    if (!alive(token)) return;
    if (tense === 'presentSimple') {
      // Every day: the sun goes round and the same thing happens again.
      await dial.nextDay(function () { if (alive(token)) acts.setup(act); });
      if (!alive(token)) return;
      clock.rate = 1.7;
      await acts.play(act);
      clock.rate = 1;
      if (!alive(token)) return;
    }
    develop(beatIndex, picture);
    if (!beatMissed) { firstTry += 1; frames[beatIndex].classList.add('is-first-try'); }
    beatMissed = false;
    await Promise.all([voice, clock.wait(500)]);
    if (!alive(token)) return;
    beatIndex += 1;
    if (beatIndex < 4) { acts.setup(beats[beatIndex].act); if (round === 1) askAction(); else askVerb(); } else finishRound(token);
  }

  function save() {
    var state = flow().state;
    state.tense = tense;
    if (flow().shouldSaveProgress()) {
      window.TenseTales.gameplay.progressStore.unlock(tense, 'storyOrder', story.level);
      window.TenseTales.gameplay.masteryStore.record(tense, 'storyOrder', story.level, misses);
    }
    flow().finishActivity(misses);
  }

  async function finishRound(token) {
    save();
    if (round === 1) {
      say('Here is your film.'); hint(''); els.cards.textContent = '';
      await playFilm(token);
      if (!alive(token)) return;
      els.dial.disabled = false; els.dial.classList.add('is-ready');
      els.dial.setAttribute('aria-label', 'Turn the dial to ' + window.TenseTales.data.beats.TIME[other(tense)]);
      openCaption();
      say('Same story, new time. Turn the dial.', false);
      els.dial.focus({ preventScroll: true });
      lock(false); rest();
      return;
    }
    finishStory();
  }

  async function playFilm(token) {
    lock(true);
    els.shell.classList.add('is-cinema'); els.skip.hidden = false;
    for (var i = 0; i < 4; i += 1) {
      beatIndex = i; markFrame(); acts.setup(beats[i].act);
      var voice = narrate(caption(true));
      if (clock.rate === 1) clock.rate = 1.2;
      await acts.play(beats[i].act);
      if (!alive(token)) return;
      if (clock.rate < 5) await voice;
      if (!alive(token)) return;
    }
    clock.rate = 1;
    els.shell.classList.remove('is-cinema'); els.skip.hidden = true;
    acts.setup('end');
  }

  async function turnDial() {
    if (busy || !els.dial.classList.contains('is-ready')) return;
    var token = run;
    lock(true);
    els.dial.disabled = true; els.dial.classList.add('is-turning');
    var from = tense;
    say('');
    await dial.turn(from, other(from));
    if (!alive(token)) return;
    els.dial.classList.remove('is-ready', 'is-turning');
    tense = other(from); round = 2;
    startRound();
  }

  function finishStory() {
    var data = window.TenseTales.data.beats;
    acts.setup('end');
    stage.actors.amir.cycle = 'cheer'; sfx('cheer');
    els.shell.classList.add('is-ended'); els.cards.textContent = ''; hint('');
    say('You fixed the film!');
    els.end.textContent = '';
    var table = document.createElement('table');
    table.innerHTML = '<caption class="sr-only">How each verb changes</caption><thead><tr><th scope="col">Yesterday</th><th scope="col">Every day</th></tr></thead>';
    var body = document.createElement('tbody');
    for (var i = 0; i < 4; i += 1) {
      var row = document.createElement('tr');
      ['pastSimple', 'presentSimple'].forEach(function (t) { var cell = document.createElement('td'); cell.textContent = data.sentenceFor(storyId, i, t).verb; row.appendChild(cell); });
      body.appendChild(row);
    }
    table.appendChild(body);
    var actions = document.createElement('div'); actions.className = 'ts-end-actions';
    [['Next story', 'so-primary-btn', function () { leave(); flow().openNext(); }],
      ['Watch the film', 'so-secondary-btn', async function () { var token = run; els.end.hidden = true; els.shell.classList.remove('is-ended'); say('Here is your film.'); await playFilm(token); if (alive(token)) finishStory(); }],
      ['Play again', 'so-secondary-btn', function () { open(storyId, other(tense)); }]].forEach(function (item) {
      var button = document.createElement('button'); button.type = 'button'; button.className = item[1]; button.textContent = item[0];
      button.addEventListener('click', item[2]); actions.appendChild(button);
    });
    els.end.append(table, actions); els.end.hidden = false;
    markFrame(); lock(false);
  }

  function leave() {
    run += 1;
    clearTimeout(restTimer);
    window.TenseTales.utils.audioManager.stopNarration();
    if (clock) { clock.stop(); clock = null; }
    els.shell.hidden = true;
  }
  function close() { leave(); flow().exitGameplay(); }

  function open(id, startTense) {
    cache();
    run += 1;
    if (clock) clock.stop();
    storyId = id; story = window.TenseTales.data.stories[id]; beats = window.TenseTales.data.beats.stories[id];
    tense = startTense || 'pastSimple'; round = 1; beatMissed = false;
    document.querySelectorAll('body > main, #game-root, #story-order-shell').forEach(function (n) { n.hidden = true; });
    flow().state.screen = 'timeStory';
    els.shell.hidden = false; els.end.hidden = true; els.skip.hidden = true;
    els.shell.classList.remove('is-cinema', 'is-ended'); els.stage.classList.remove('is-dozing', 'is-jammed');
    els.title.textContent = story.title;
    flow().placeSoundControls(els.shell);
    clock = window.TenseTales.stage.timeline.create();
    clock.reduced = prefersReducedMotion();
    stage = window.TenseTales.stage.actor.create(els.stage, clock);
    dial = window.TenseTales.stage.timeDial.create(els.dial, stage);
    acts = window.TenseTales.stage.fallenBooks.create(stage);
    clock.start();
    window.scrollTo(0, 0);
    startRound();
  }

  window.TenseTales.gameplay.timeStory = { open: open, has: function (id) { return window.TenseTales.data.beats.has(id); }, inspect: function () { return { stage: stage, clock: clock, acts: acts, dial: dial, busy: busy, beat: beatIndex, tense: tense, round: round }; } };
})();

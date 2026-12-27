// The three times a story can happen in, in the order they come on the dial.
// Every screen takes its words for a tense from here.
(function () {
  var TIMES = {
    pastSimple: {
      time: 'Yesterday', short: 'Past', name: 'Past Simple', shows: 'an action that already happened',
      reason: 'Use this because it already happened.',
    },
    presentSimple: {
      time: 'Every day', short: 'Present', name: 'Present Simple', shows: 'an action that happens regularly',
      reason: 'Use this because it happens regularly, not just right now.',
    },
    futureSimple: {
      time: 'Tomorrow', short: 'Future', name: 'Future Simple', shows: 'an action that has not happened yet',
      reason: 'Use “will” because it has not happened yet.',
    },
  };
  var ORDER = Object.keys(TIMES);
  function has(tense) { return ORDER.indexOf(tense) !== -1; }
  // All three times, starting with this one and going round the dial.
  function from(tense) { var at = Math.max(0, ORDER.indexOf(tense)); return ORDER.slice(at).concat(ORDER.slice(0, at)); }
  // One empty branch per tense, for the saved data.
  function each(make) { var out = {}; ORDER.forEach(function (tense) { out[tense] = make(tense); }); return out; }
  function of(tense) { return TIMES[tense]; }

  var api = { ORDER: ORDER, has: has, from: from, each: each, of: of };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.TenseTales.data.times = api;
})();

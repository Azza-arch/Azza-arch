// Player counter: week keys (Malaysia time), input cleaning and the weekly Telegram text.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { weekKey, weekLabel, cleanItems, reportText } from '../src/stats-report.js';

test('weeks start on Monday, Malaysia time', () => {
  assert.equal(weekKey(Date.parse('2026-12-14T00:00:00+08:00')), '2026-12-14');   // Monday 00:00 MYT
  assert.equal(weekKey(Date.parse('2026-12-13T23:59:00+08:00')), '2026-12-07');   // Sunday night is still last week
  assert.equal(weekKey(Date.parse('2026-12-13T17:00:00Z')), '2026-12-14');        // Sunday 17:00 UTC is Monday 01:00 MYT
  assert.equal(weekKey(Date.parse('2027-01-01T12:00:00+08:00')), '2026-12-28');   // across the new year
  assert.equal(weekLabel('2026-12-28'), '28 Dis – 3 Jan 2027');
});

test('only known keys and small whole numbers are counted', () => {
  assert.deepEqual(cleanItems({ players: 2, rooms: 1, 'done:p1': 1, 'start:pulau': 1 }), { players: 2, rooms: 1, 'done:p1': 1, 'start:pulau': 1 });
  assert.deepEqual(cleanItems({ players: 0, rooms: 1.5, hack: 1, 'done:P1': 1, ['done:' + 'x'.repeat(30)]: 1, players2: 1, 'start:p1': 999 }), {});
  assert.deepEqual(cleanItems(null), {});
});

test('report compares with last week and explains what a player is', () => {
  const t = reportText('2026-12-14', { players: 12, rooms: 6, 'start:p1': 6, 'done:p1': 4, 'done:p2': 1, 'start:p2': 3 },
    { players: 8, 'done:p1': 2 }, { players: 40, rooms: 20, 'done:p6': 1 });
  assert.match(t, /minggu 14 Dis – 20 Dis 2026/);
  assert.match(t, /Pemain: 12 \(minggu lepas 8, \+4\)/);
  assert.match(t, /Main berdua: 6 bilik/);
  assert.match(t, /Level habis: 5 \(minggu lepas 2\)/);
  assert.match(t, /- Pulau 1: 6 \/ 4/);
  assert.match(t, /- Pulau 2: 3 \/ 1/);
  assert.doesNotMatch(t, /Pulau 3/);
  assert.match(t, /Sejak mula: 40 pemain, 20 bilik, 1 kali tamat/);
  assert.match(t, /bukan bilangan orang unik/);
  const empty = reportText('2026-12-14', {}, {}, {});
  assert.match(empty, /Pemain: 0 \(minggu lepas 0, sama\)/);
  assert.doesNotMatch(empty, /Ikut pulau/);
});

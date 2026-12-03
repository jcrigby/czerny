import test from 'node:test';
import assert from 'node:assert/strict';
import { update, pickNext, median, BOX_INTERVALS } from '../js/scheduler.js';

const pool = ['a', 'b', 'c', 'd'].map((id) => ({ id }));
const first = () => 0;

test('median', () => {
  assert.equal(median([]), null);
  assert.equal(median([3, 1, 2]), 2);
  assert.equal(median([4, 1, 2, 3]), 2.5);
});

test('fast correct moves up a box, slow correct stays, miss goes to box 1', () => {
  let r = update(null, { correct: true, ms: 1000 }, 0, 5000);
  assert.equal(r.box, 2);
  assert.equal(r.due, BOX_INTERVALS[2]);
  r = update(r, { correct: true, ms: 9000 }, 0, 5000);
  assert.equal(r.box, 2);
  r = update(r, { correct: true, ms: 1000 }, 0, 5000);
  assert.equal(r.box, 3);
  r = update(r, { correct: false, ms: 4000 }, 100, 5000);
  assert.equal(r.box, 1);
  assert.equal(r.due, 100);
  assert.equal(r.attempts, 4);
  assert.equal(r.correct, 3);
  assert.equal(r.medianMs, 2500);
});

test('box tops out at 5 and stored times are bounded', () => {
  let r = null;
  for (let i = 0; i < 20; i++) r = update(r, { correct: true, ms: 100 + i }, 0, 5000);
  assert.equal(r.box, 5);
  assert.equal(r.times.length, 9);
});

test('a skip (no time) is a miss', () => {
  const r = update(null, { correct: false, ms: null }, 0, 5000);
  assert.equal(r.box, 1);
  assert.deepEqual(r.times, []);
});

test('due items come before new ones, lowest box first', () => {
  const progress = {
    a: { box: 3, due: 0 },
    b: { box: 1, due: 50 },
    c: { box: 2, due: 10 }
  };
  assert.equal(pickNext(pool, progress, [], 100, first).id, 'b');
});

test('new items when nothing is due', () => {
  const progress = { a: { box: 2, due: 1000 }, b: { box: 2, due: 1000 }, c: { box: 2, due: 1000 } };
  assert.equal(pickNext(pool, progress, [], 100, first).id, 'd');
});

test('practice ahead: soonest due when nothing is due or new', () => {
  const progress = {
    a: { box: 2, due: 900 }, b: { box: 2, due: 300 }, c: { box: 2, due: 500 }, d: { box: 4, due: 9000 }
  };
  assert.equal(pickNext(pool, progress, [], 100, first).id, 'b');
});

test('the last two items are avoided', () => {
  const progress = { a: { box: 1, due: 0 }, b: { box: 1, due: 0 } };
  assert.equal(pickNext(pool, progress, ['a', 'b'], 100, first).id === 'a', false);
  assert.ok(['c', 'd'].includes(pickNext(pool, progress, ['a', 'b'], 100, first).id));
});

test('small pools still work', () => {
  assert.equal(pickNext([{ id: 'x' }], {}, ['x'], 0, first).id, 'x');
  const two = [{ id: 'x' }, { id: 'y' }];
  assert.equal(pickNext(two, {}, ['x'], 0, first).id, 'y');
  assert.equal(pickNext([], {}, [], 0, first), null);
});

test('a missed item comes back within a few items', () => {
  let progress = {};
  const recent = [];
  let now = 0;
  const big = 'abcdefghij'.split('').map((id) => ({ id }));
  const shown = [];
  for (let i = 0; i < 8; i++) {
    const it = pickNext(big, progress, recent, now, first);
    shown.push(it.id);
    recent.push(it.id);
    const miss = shown.length === 1;
    progress = Object.assign({}, progress, { [it.id]: update(progress[it.id], { correct: !miss, ms: 1000 }, now, 5000) });
    now += 3000;
  }
  const missedId = shown[0];
  assert.ok(shown.indexOf(missedId, 1) > 0 && shown.indexOf(missedId, 1) <= 3, shown.join(''));
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { createSession, addResult, isOver, summarize } from '../js/session.js';

function sample() {
  let s = createSession('chord', 0);
  s = addResult(s, { itemId: 'C', label: 'C', type: 'maj', correct: true, ms: 2000 });
  s = addResult(s, { itemId: 'Dm', label: 'Dm', type: 'min', correct: false, ms: 6000 });
  s = addResult(s, { itemId: 'Dm', label: 'Dm', type: 'min', correct: false, ms: null, skipped: true });
  s = addResult(s, { itemId: 'G', label: 'G', type: 'maj', correct: true, ms: 3000 });
  return s;
}

test('summary: accuracy, median time, per type, most missed', () => {
  const sum = summarize(sample());
  assert.equal(sum.overall.n, 4);
  assert.equal(sum.overall.accuracy, 0.5);
  assert.equal(sum.overall.medianMs, 3000);
  const maj = sum.byType.find((t) => t.type === 'maj');
  assert.equal(maj.accuracy, 1);
  assert.equal(maj.medianMs, 2500);
  const min = sum.byType.find((t) => t.type === 'min');
  assert.equal(min.accuracy, 0);
  assert.deepEqual(sum.missed, [{ itemId: 'Dm', label: 'Dm', misses: 2 }]);
});

test('empty session summary', () => {
  const sum = summarize(createSession('note', 0));
  assert.equal(sum.overall.accuracy, null);
  assert.equal(sum.overall.medianMs, null);
});

test('end by count or by time', () => {
  const s = sample();
  assert.equal(isOver(s, { mode: 'count', count: 4 }, 0), true);
  assert.equal(isOver(s, { mode: 'count', count: 5 }, 0), false);
  assert.equal(isOver(s, { mode: 'time', minutes: 5 }, 299999), false);
  assert.equal(isOver(s, { mode: 'time', minutes: 5 }, 300000), true);
});

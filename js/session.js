// One drill session: results, end condition and summary. Pure.

import { median } from './scheduler.js';

export const DEFAULT_SESSION_SETTINGS = {
  mode: 'count',   // 'count' or 'time'
  count: 20,
  minutes: 5
};

export function createSession(drill, startedAt) {
  return { drill: drill, startedAt: startedAt, results: [] };
}

// result: { itemId, label, type, correct, ms, skipped }
// `correct` means right at the first try; ms is prompt-to-correct-answer
// time and is null for a skip.
export function addResult(session, result) {
  return Object.assign({}, session, { results: session.results.concat([result]) });
}

export function isOver(session, settings, now) {
  const s = Object.assign({}, DEFAULT_SESSION_SETTINGS, settings);
  if (s.mode === 'time') return now - session.startedAt >= s.minutes * 60 * 1000;
  return session.results.length >= s.count;
}

function stats(results) {
  const n = results.length;
  const right = results.filter(function (r) { return r.correct; }).length;
  const times = results.filter(function (r) { return r.ms != null; }).map(function (r) { return r.ms; });
  return { n: n, correct: right, accuracy: n ? right / n : null, medianMs: median(times) };
}

// { overall, byType: [{ type, n, correct, accuracy, medianMs }], missed: [{ itemId, label, misses }] }
export function summarize(session) {
  const res = session.results;
  const types = [];
  res.forEach(function (r) { if (types.indexOf(r.type) < 0) types.push(r.type); });

  const misses = {};
  res.forEach(function (r) {
    if (r.correct) return;
    if (!misses[r.itemId]) misses[r.itemId] = { itemId: r.itemId, label: r.label, misses: 0 };
    misses[r.itemId].misses++;
  });
  const missed = Object.keys(misses).map(function (k) { return misses[k]; });
  missed.sort(function (a, b) { return b.misses - a.misses; });

  return {
    drill: session.drill,
    overall: stats(res),
    byType: types.map(function (t) {
      return Object.assign({ type: t }, stats(res.filter(function (r) { return r.type === t; })));
    }),
    missed: missed.slice(0, 5)
  };
}

// Leitner-box spaced repetition. Pure: no DOM, no MIDI, no clock.
//
// Every item has a box from 1 to 5 and a due time.
//   miss (or skip)     -> box 1, due now; it returns after a couple of other items
//   correct but slow   -> stays in its box
//   correct and fast   -> moves up one box
// A box's interval decides how long until the item is due again.

const MIN = 60 * 1000;
const DAY = 24 * 60 * MIN;

export const BOX_INTERVALS = [null, 0, 10 * MIN, 1 * DAY, 3 * DAY, 7 * DAY];
export const MAX_BOX = 5;
const RECENT_TIMES = 9;

export function median(values) {
  if (!values.length) return null;
  const s = values.slice().sort(function (a, b) { return a - b; });
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

export function newRecord(itemId) {
  return { itemId: itemId, box: 1, due: 0, attempts: 0, correct: 0, times: [], medianMs: null };
}

// result: { correct: bool, ms: number|null }. Returns a new record.
export function update(record, result, now, slowMs) {
  const r = Object.assign({}, record || {});
  r.attempts = (r.attempts || 0) + 1;
  r.correct = r.correct || 0;
  r.times = (r.times || []).slice();
  let box = r.box || 1;
  if (!result.correct) {
    box = 1;
  } else {
    r.correct++;
    if (!(result.ms > slowMs)) box = Math.min(box + 1, MAX_BOX);
  }
  if (result.ms != null) {
    r.times.push(Math.round(result.ms));
    if (r.times.length > RECENT_TIMES) r.times = r.times.slice(-RECENT_TIMES);
  }
  r.medianMs = median(r.times);
  r.box = box;
  r.due = now + BOX_INTERVALS[box];
  return r;
}

// Choose the next item.
//   pool:     the items the current settings allow
//   progress: { itemId: record }
//   recent:   ids of the last items shown, newest last
//   random:   () => [0, 1), injectable for tests
// Order of preference: due items (lowest box, then most overdue), then items
// never seen, then whatever comes due soonest. The last two items shown are
// avoided whenever the pool has enough other items.
export function pickNext(pool, progress, recent, now, random) {
  if (!pool.length) return null;
  const rnd = random || Math.random;
  const nAvoid = Math.min(2, pool.length - 1);
  const avoid = nAvoid > 0 ? (recent || []).slice(-nAvoid) : [];
  const candidates = pool.filter(function (it) { return avoid.indexOf(it.id) < 0; });

  const due = [];
  const fresh = [];
  candidates.forEach(function (it) {
    const rec = progress[it.id];
    if (!rec) fresh.push(it);
    else if (rec.due <= now) due.push(it);
  });

  if (due.length) {
    due.sort(function (a, b) {
      const ra = progress[a.id];
      const rb = progress[b.id];
      return (ra.box - rb.box) || (ra.due - rb.due);
    });
    // Pick at random among the items that tie on box, so a batch made due at
    // the same moment does not always come back in the same order.
    const lowBox = progress[due[0].id].box;
    const tied = due.filter(function (it) { return progress[it.id].box === lowBox; });
    return tied[Math.floor(rnd() * tied.length)];
  }
  if (fresh.length) return fresh[Math.floor(rnd() * fresh.length)];

  candidates.sort(function (a, b) { return progress[a.id].due - progress[b.id].due; });
  return candidates[0];
}

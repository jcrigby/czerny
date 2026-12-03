import test from 'node:test';
import assert from 'node:assert/strict';
import { notePool, checkNote } from '../js/drills/notes.js';

const labels = (pool) => pool.map((i) => i.label);

test('default pool: white keys C3 to C5 on both staves', () => {
  const pool = notePool({});
  assert.equal(pool.length, 15);
  assert.equal(pool[0].label, 'C3');
  assert.equal(pool[14].label, 'C5');
  assert.equal(pool.find((i) => i.label === 'B3').clef, 'bass');
  assert.equal(pool.find((i) => i.label === 'C4').clef, 'treble');
});

test('clef filter', () => {
  assert.ok(notePool({ clef: 'treble' }).every((i) => i.midi >= 60));
  assert.ok(notePool({ clef: 'bass' }).every((i) => i.midi < 60));
});

test('accidentals add both spellings of black keys', () => {
  const pool = notePool({ low: 'C4', high: 'E4', accidentals: true });
  assert.deepEqual(labels(pool), ['C4', 'C#4', 'Db4', 'D4', 'D#4', 'Eb4', 'E4']);
  assert.equal(pool[1].midi, pool[2].midi);
  assert.equal(pool[1].type, 'treble accidental');
});

test('the skip and repeat keys are never asked', () => {
  const pool = notePool({ low: 'A0', high: 'C8' });
  assert.ok(pool.every((i) => i.midi > 21 && i.midi < 108));
});

test('octave must match', () => {
  const c4 = notePool({}).find((i) => i.label === 'C4');
  assert.equal(checkNote(c4, 60), true);
  assert.equal(checkNote(c4, 72), false);
  assert.equal(checkNote(c4, 48), false);
});

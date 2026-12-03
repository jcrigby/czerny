import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultData, normalize, toExportJson, fromExportJson } from '../js/storage.js';
import { parseMessage, chooseInput } from '../js/midi.js';

test('export and import round trip', () => {
  const d = defaultData();
  d.progress['note:C4'] = { itemId: 'note:C4', box: 3, due: 5 };
  d.settings.chords.types = ['maj', 'min'];
  const back = fromExportJson(toExportJson(d, 0));
  assert.deepEqual(back, d);
});

test('import rejects foreign files', () => {
  assert.throws(() => fromExportJson('nope'), /JSON/);
  assert.throws(() => fromExportJson('{"a":1}'), /czerny/);
  assert.throws(() => fromExportJson('{"format":"czerny-progress","version":99}'), /newer/);
});

test('normalize fills gaps and drops junk', () => {
  const d = normalize({ settings: { notes: { clef: 'bass' } }, progress: { x: 5, y: { box: 1 } } });
  assert.equal(d.settings.notes.clef, 'bass');
  assert.equal(d.settings.notes.low, 'C3');
  assert.deepEqual(Object.keys(d.progress), ['y']);
  assert.deepEqual(normalize(null), defaultData());
});

test('MIDI parsing', () => {
  assert.deepEqual(parseMessage([144, 60, 72]), { type: 'on', note: 60, velocity: 72, channel: 0 });
  assert.equal(parseMessage([144, 60, 0]).type, 'off');
  assert.equal(parseMessage([0x83, 60, 40]).type, 'off');
  assert.equal(parseMessage([0x83, 60, 40]).channel, 3);
  assert.deepEqual(parseMessage([176, 64, 127]), { type: 'cc', controller: 64, value: 127, channel: 0 });
  assert.equal(parseMessage([254]), null);
  assert.equal(parseMessage([248]), null);
  assert.equal(parseMessage([0xc0, 5]), null);
});

test('input choice: remembered id, then name, then the only one', () => {
  const inputs = [{ id: '1', name: 'Digital Keyboard' }, { id: '2', name: 'Through' }];
  assert.equal(chooseInput(inputs, { id: '2', name: 'x' }).id, '2');
  assert.equal(chooseInput(inputs, { id: '9', name: 'Digital Keyboard' }).id, '1');
  assert.equal(chooseInput(inputs, null), null);
  assert.equal(chooseInput([inputs[0]], null).id, '1');
});

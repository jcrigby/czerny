// Progress persistence in localStorage, plus JSON export and import.
// The parse/validate functions are pure; load/save touch localStorage only
// if it exists, so the module also loads under Node for tests.

import { DEFAULT_NOTE_SETTINGS } from './drills/notes.js';
import { DEFAULT_CHORD_SETTINGS } from './drills/chords.js';
import { DEFAULT_SESSION_SETTINGS } from './session.js';

const KEY = 'czerny.v1';
const FORMAT = 'czerny-progress';
const VERSION = 1;
const MAX_SESSIONS = 200;

export function defaultData() {
  return {
    settings: {
      notes: Object.assign({}, DEFAULT_NOTE_SETTINGS),
      chords: Object.assign({}, DEFAULT_CHORD_SETTINGS),
      session: Object.assign({}, DEFAULT_SESSION_SETTINGS),
      midiInput: null,          // { id, name }
      showKeyboard: false
    },
    progress: {},               // itemId -> scheduler record
    sessions: []                // finished sessions, newest last
  };
}

function isObject(x) {
  return x !== null && typeof x === 'object' && !Array.isArray(x);
}

// Fill in anything missing so older or partial data still works.
export function normalize(data) {
  const d = defaultData();
  if (!isObject(data)) return d;
  if (isObject(data.settings)) {
    ['notes', 'chords', 'session'].forEach(function (k) {
      if (isObject(data.settings[k])) d.settings[k] = Object.assign(d.settings[k], data.settings[k]);
    });
    if (isObject(data.settings.midiInput)) d.settings.midiInput = data.settings.midiInput;
    d.settings.showKeyboard = !!data.settings.showKeyboard;
  }
  if (isObject(data.progress)) {
    Object.keys(data.progress).forEach(function (id) {
      const r = data.progress[id];
      if (isObject(r) && typeof r.box === 'number') d.progress[id] = r;
    });
  }
  if (Array.isArray(data.sessions)) d.sessions = data.sessions.filter(isObject).slice(-MAX_SESSIONS);
  return d;
}

export function toExportJson(data, now) {
  return JSON.stringify({
    format: FORMAT,
    version: VERSION,
    exportedAt: new Date(now).toISOString(),
    data: data
  }, null, 1);
}

// Throws an Error with a readable message if the file is not ours.
export function fromExportJson(text) {
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch (e) {
    throw new Error('Not a JSON file.');
  }
  if (!isObject(parsed) || parsed.format !== FORMAT) {
    throw new Error('Not a czerny progress file.');
  }
  if (parsed.version > VERSION) {
    throw new Error('This file is from a newer version of czerny.');
  }
  return normalize(parsed.data);
}

export function load() {
  try {
    const text = window.localStorage.getItem(KEY);
    return normalize(text ? JSON.parse(text) : null);
  } catch (e) {
    return defaultData();
  }
}

// Returns false if storage is unavailable or full.
export function save(data) {
  try {
    data.sessions = data.sessions.slice(-MAX_SESSIONS);
    window.localStorage.setItem(KEY, JSON.stringify(data));
    return true;
  } catch (e) {
    return false;
  }
}

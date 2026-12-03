// Web MIDI input and device selection.
// parseMessage is pure; the rest wraps navigator.requestMIDIAccess.

// Returns { type: 'on' | 'off' | 'cc', note, velocity, channel } or null for
// anything the app ignores (active sensing 254, clock 248, sysex, ...).
// Note-on with velocity 0 is a note-off, as many Yamaha keyboards send it.
export function parseMessage(data) {
  if (!data || data.length < 1) return null;
  const status = data[0];
  if (status >= 0xf0) return null;
  const kind = status & 0xf0;
  const channel = status & 0x0f;
  if (data.length < 3) return null;
  if (kind === 0x90) {
    return { type: data[2] > 0 ? 'on' : 'off', note: data[1], velocity: data[2], channel: channel };
  }
  if (kind === 0x80) {
    return { type: 'off', note: data[1], velocity: data[2], channel: channel };
  }
  if (kind === 0xb0) {
    return { type: 'cc', controller: data[1], value: data[2], channel: channel };
  }
  return null;
}

export function isSupported() {
  return typeof navigator !== 'undefined' && typeof navigator.requestMIDIAccess === 'function';
}

// handlers: { onMessage(parsed), onDevicesChanged(inputs) }
// Resolves to a controller, or rejects with an Error whose message is shown
// to the user.
export function connect(handlers) {
  if (!isSupported()) {
    return Promise.reject(new Error('This browser has no Web MIDI. Use Chrome or Chromium, over https or localhost.'));
  }
  return navigator.requestMIDIAccess({ sysex: false }).then(function (access) {
    let current = null;

    function inputs() {
      const list = [];
      access.inputs.forEach(function (input) {
        list.push({ id: input.id, name: input.name || input.id, state: input.state });
      });
      return list;
    }

    function listen(e) {
      const msg = parseMessage(e.data);
      if (msg) handlers.onMessage(msg);
    }

    function select(id) {
      if (current) current.onmidimessage = null;
      current = null;
      access.inputs.forEach(function (input) {
        if (input.id === id) current = input;
      });
      if (current) current.onmidimessage = listen;
      return current ? { id: current.id, name: current.name || current.id } : null;
    }

    access.onstatechange = function () {
      handlers.onDevicesChanged(inputs());
    };

    return {
      inputs: inputs,
      select: select,
      selected: function () { return current ? current.id : null; }
    };
  }, function (err) {
    throw new Error('MIDI access was refused (' + (err && err.name ? err.name : 'error') +
      '). Allow MIDI for this site in Chrome\'s site settings, then reload.');
  });
}

// Pick the input to use: the remembered one by id, then by name, then the
// only one there is.
export function chooseInput(inputs, remembered) {
  if (remembered) {
    for (let i = 0; i < inputs.length; i++) if (inputs[i].id === remembered.id) return inputs[i];
    for (let i = 0; i < inputs.length; i++) if (inputs[i].name === remembered.name) return inputs[i];
  }
  return inputs.length === 1 ? inputs[0] : null;
}

# Hardware and MIDI link

## Equipment

- **Piano:** Yamaha DGX-620 "Portable Grand", 88 weighted keys. Rear panel has USB TO HOST (USB Type B), USB TO DEVICE (Type A, for storage), SUSTAIN, PHONES/OUTPUT (1/4 inch) and DC IN 12V.
- **Host at the piano:** an old but working Chromebook. It serves as display, keyboard and the machine that runs the app. The piano plugs straight into it.
- **Fallback host:** a Linux desktop a few feet from the piano.

## Connection

- Cable: USB-A to USB-B (a printer cable), or USB-C to USB-B if the Chromebook has only USB-C ports.
- Passive USB 2.0 cables work up to about 5 m (16 ft).
- The USB link carries MIDI only. Sound still comes from the piano's speakers or headphone jack.
- MIDI note range of the 88 keys: 21 (A0) to 108 (C8). Middle C is 60.

## Link tests: not yet run

The DGX-620 dates from about 2007 and it has not been confirmed that it appears as a MIDI device without a vendor driver. Run these before building anything that depends on it.

### Chromebook or any Chrome browser

1. Plug the piano in and switch it on.
2. Open any https page and press Ctrl+Shift+J for the console.
3. Paste:

```js
navigator.requestMIDIAccess().then(a=>{for(const i of a.inputs.values()){console.log(i.name);i.onmidimessage=m=>console.log(m.data)}})
```

4. Allow the MIDI permission prompt and press some keys.

Expected: the device name, then three numbers per event, for example `[144, 60, 72]` for middle C pressed (status, note, velocity).

### Linux desktop

```sh
aconnect -l                    # look for a Yamaha / Digital Keyboard client
aseqdump -p <client:port>      # press keys; expect "Note on" lines
```

The kernel's `snd-usb-audio` driver includes quirk entries for many Yamaha keyboards, so the piano may work even if it is not strictly class compliant.

## If the piano does not show up

- Try the Linux desktop if the Chromebook failed, and the reverse.
- Check `dmesg` on Linux for the USB vendor and product IDs when the cable is plugged in.
- The app design does not change. Worst case, the Linux desktop hosts the app and the Chromebook is dropped.

## Things to know about the piano's MIDI output

- Some Yamaha keyboards send note-off as note-on with velocity 0. Treat both as note-off.
- Expect active-sensing messages (status 254) roughly every 300 ms and timing clock (248). Ignore them.
- The sustain pedal arrives as control change 64.

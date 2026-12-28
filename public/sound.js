// The sounds for a session that needs you and for one that has gone idle. Made with Web Audio, so there are no sound files.
// A note: when it starts and how long it rings (seconds), its pitch (Hz), and optionally the pitch it slides to, its wave and loudness.
// It fades from the start like something struck, unless it has `hold`: then it sounds on like something blown. `brass` makes it a trumpet.
const bell = (at, hz, length, gain) => [1, 2.76, 5.4].map((m, i) => ({ at, hz: hz * m, length: length / (i + 1), gain: gain / (i * 2 + 1) }));
const brass = (at, hz, length) => ({ at, hz, length, hold: true, brass: true, gain: .075 });
const SOUNDS = {
  chime: ['Chime', [{ at: 0, hz: 659, length: .5 }, { at: .16, hz: 880, length: .9 }]],
  bell: ['Bell', bell(0, 620, 1.8, .3)],
  marimba: ['Marimba', [523, 659, 784].flatMap((hz, i) => [{ at: i * .11, hz, length: .35 }, { at: i * .11, hz: hz * 4, length: .08, gain: .08 }])],
  drop: ['Water drop', [{ at: 0, hz: 420, to: 1250, length: .16 }, { at: .2, hz: 560, to: 1600, length: .18, gain: .22 }]],
  knock: ['Knock', [0, .15, .3].flatMap((at) => [{ at, hz: 230, to: 90, length: .11, gain: .6 }, { at, hz: 900, to: 300, length: .03, wave: 'triangle', gain: .25 }])],
  fanfare: ['Fanfare', [ // three trumpets: ta-ta-taa
    ...[0, .1].flatMap((at) => [brass(at, 392, .08), brass(at, 523, .08)]), ...[392, 523, 659, 784].map((hz) => brass(.2, hz, .5))]],
  doorbell: ['Doorbell', [...bell(0, 659, 1, .26), ...bell(.42, 523, 1.5, .26)]],
  harp: ['Harp', [392, 494, 587, 784, 988, 1175].flatMap((hz, i) => [{ at: i * .07, hz, length: 1.1, wave: 'triangle', gain: .17 }, { at: i * .07, hz: hz * 2, length: .4, gain: .05 }])],
  musicbox: ['Music box', [[0, 1319], [.17, 1047], [.34, 1175], [.51, 1568]].flatMap(([at, hz]) => [{ at, hz, length: .8, gain: .17 }, { at, hz: hz * 3, length: .22, gain: .05 }])],
  cuckoo: ['Cuckoo', [0, .75].flatMap((at) => [{ at, hz: 784, length: .24, hold: true, gain: .22 }, { at: at + .28, hz: 622, length: .34, hold: true, gain: .22 }])],
  coin: ['Coin', [{ at: 0, hz: 988, length: .09, wave: 'square', hold: true, gain: .15 }, { at: .09, hz: 1319, length: .55, wave: 'square', gain: .17 }]],
  sonar: ['Sonar', [[0, .3], [.45, .1], [.9, .035]].map(([at, gain]) => ({ at, hz: 1040, to: 985, length: 1, gain }))], // with its echoes
};
export const SOUND_NAMES = { off: 'No sound', ...Object.fromEntries(Object.entries(SOUNDS).map(([k, [label]]) => [k, label])) };

// What there is a sound for: where the choice is kept, the first choice, and what it is called.
export const EVENTS = {
  needs: { key: 'sound', first: 'chime', label: 'Needs you or fails' },
  idle: { key: 'sound-idle', first: 'marimba', label: 'Becomes idle' },
};
export const chosenSound = (event) => {
  const name = localStorage.getItem(EVENTS[event].key);
  return Object.hasOwn(SOUND_NAMES, name || '') ? name : EVENTS[event].first;
};
export const chooseSound = (event, name) => localStorage.setItem(EVENTS[event].key, name);

/** Writes the notes of a sound to `out`, from `start` on. Returns how many seconds it takes. */
function perform(audio, out, name, start) {
  let end = 0;
  for (const { at, hz, to, length, wave = 'sine', gain = .3, hold, brass: trumpet } of SOUNDS[name][1]) {
    const from = start + at;
    const volume = audio.createGain();
    volume.gain.setValueAtTime(0, from);
    volume.gain.linearRampToValueAtTime(gain, from + (trumpet ? .025 : .008));
    if (hold) {
      const fade = Math.min(length * .4, .3);
      volume.gain.linearRampToValueAtTime(gain * .8, from + length - fade);
      volume.gain.linearRampToValueAtTime(0, from + length);
    } else volume.gain.exponentialRampToValueAtTime(.0001, from + length);
    let into = volume;
    if (trumpet) { // brass gets brighter as it is blown harder, a moment after the note starts
      into = audio.createBiquadFilter();
      into.type = 'lowpass';
      into.Q.value = 1.2;
      into.frequency.setValueAtTime(hz * 1.5, from);
      into.frequency.linearRampToValueAtTime(hz * 6, from + .05);
      into.frequency.linearRampToValueAtTime(hz * 3.5, from + Math.max(.09, length));
      into.connect(volume);
    }
    for (const detune of trumpet ? [-5, 5] : [0]) { // two players are never quite in tune
      const tone = audio.createOscillator();
      tone.type = trumpet ? 'sawtooth' : wave;
      tone.detune.value = detune;
      tone.frequency.setValueAtTime(hz, from);
      if (to) tone.frequency.exponentialRampToValueAtTime(to, from + length);
      tone.connect(into);
      tone.start(from);
      tone.stop(from + length);
    }
    volume.connect(out);
    end = Math.max(end, at + length);
  }
  return end;
}

let audio;
let playing; // the volume of the last sound, to cut it off when another starts
let rest;
/** Resolves to false when the browser does not allow sound yet: it wants a click or a key on the page first. */
export async function playSound(name) {
  if (playing) { playing.disconnect(); playing = null; }
  if (!Object.hasOwn(SOUNDS, name)) return true;
  audio ??= new AudioContext();
  clearTimeout(rest);
  if (audio.state !== 'running') await Promise.race([audio.resume(), new Promise((done) => { setTimeout(done, 500); })]);
  if (audio.state !== 'running') { audio.suspend(); return false; } // or it would sound at the first click, long after
  playing?.disconnect();
  const out = playing = audio.createGain();
  out.connect(audio.destination);
  const end = .03 + perform(audio, out, name, audio.currentTime + .03);
  rest = setTimeout(() => audio.suspend(), end * 1000 + 300); // lets go of the speakers
  return true;
}

let before = null; // session -> its state the last time; null until the first look
const resting = new Map(); // session that stopped working -> when that was seen
const SETTLED = 1200; // ms: between two steps a session can be idle for a moment
/** Plays the chosen sound when a session starts to need you or fails, or goes idle after work. The demo makes no sound, nor does opening the page. */
export function ringFor(sessions) {
  const now = new Map(sessions.filter((s) => !s.demo).map((s) => [s.id, s.state]));
  const then = before;
  before = now;
  if (!then) return;
  for (const [id, state] of now) if (state === 'idle' && ['working', 'needs'].includes(then.get(id))) resting.set(id, Date.now());
  const wanted = [...now].some(([id, state]) => ['needs', 'failed'].includes(state) && then.get(id) !== state);
  let rested = false;
  for (const [id, since] of resting) {
    if (now.get(id) !== 'idle') resting.delete(id);
    else if (Date.now() - since >= SETTLED) { resting.delete(id); rested = true; }
  }
  if (wanted) ring('needs');
  else if (rested) ring('idle');
}
function ring(event) {
  const name = chosenSound(event);
  if (name === 'off') return;
  const mark = `rang-${event}`;
  if (Math.abs(Date.now() - Number(localStorage.getItem(mark))) < 3000) return; // another tab just did
  playSound(name).then((heard) => { if (heard) localStorage.setItem(mark, Date.now()); });
}

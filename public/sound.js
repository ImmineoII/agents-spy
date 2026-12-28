// The sound for a session that needs you. Made with Web Audio, so there are no sound files.
// A note: when it starts and how long it rings (seconds), its pitch (Hz), and optionally the pitch it slides to, its wave and loudness.
const bell = (at, hz, length, gain) => [1, 2.76, 5.4].map((m, i) => ({ at, hz: hz * m, length: length / (i + 1), gain: gain / (i * 2 + 1) }));
const SOUNDS = {
  chime: ['Chime', [{ at: 0, hz: 659, length: .5 }, { at: .16, hz: 880, length: .9 }]],
  bell: ['Bell', bell(0, 620, 1.8, .3)],
  marimba: ['Marimba', [523, 659, 784].flatMap((hz, i) => [{ at: i * .11, hz, length: .35 }, { at: i * .11, hz: hz * 4, length: .08, gain: .08 }])],
  drop: ['Water drop', [{ at: 0, hz: 420, to: 1250, length: .16 }, { at: .2, hz: 560, to: 1600, length: .18, gain: .22 }]],
  knock: ['Knock', [0, .15, .3].flatMap((at) => [{ at, hz: 230, to: 90, length: .11, gain: .6 }, { at, hz: 900, to: 300, length: .03, wave: 'triangle', gain: .25 }])],
  fanfare: ['Fanfare', [[0, 523, .14], [.15, 523, .14], [.3, 784, .7]].map(([at, hz, length]) => ({ at, hz, length, wave: 'sawtooth', gain: .1 }))],
};
export const SOUND_NAMES = { off: 'No sound', ...Object.fromEntries(Object.entries(SOUNDS).map(([k, [label]]) => [k, label])) };

export const chosenSound = () => {
  const name = localStorage.getItem('sound');
  return Object.hasOwn(SOUND_NAMES, name || '') ? name : 'chime';
};
export const chooseSound = (name) => localStorage.setItem('sound', name);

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
  const start = audio.currentTime + .03;
  let end = 0;
  for (const { at, hz, to, length, wave = 'sine', gain = .3 } of SOUNDS[name][1]) {
    const tone = audio.createOscillator();
    const volume = audio.createGain();
    tone.type = wave;
    tone.frequency.setValueAtTime(hz, start + at);
    if (to) tone.frequency.exponentialRampToValueAtTime(to, start + at + length);
    volume.gain.setValueAtTime(0, start + at);
    volume.gain.linearRampToValueAtTime(gain, start + at + .008);
    volume.gain.exponentialRampToValueAtTime(.0001, start + at + length);
    tone.connect(volume).connect(out);
    tone.start(start + at);
    tone.stop(start + at + length);
    end = Math.max(end, at + length);
  }
  rest = setTimeout(() => audio.suspend(), end * 1000 + 300); // lets go of the speakers
  return true;
}

let calling = null; // the sessions that needed you last time; null until the first look
/** Plays the chosen sound when a session starts to need you or fails. The demo makes no sound, nor does opening the page. */
export function ringFor(sessions) {
  const now = new Set(sessions.filter((s) => !s.demo && ['needs', 'failed'].includes(s.state)).map((s) => `${s.id} ${s.state}`));
  const fresh = calling && [...now].some((k) => !calling.has(k));
  calling = now;
  if (!fresh || chosenSound() === 'off') return;
  if (Math.abs(Date.now() - Number(localStorage.getItem('rang'))) < 3000) return; // another tab just did
  playSound(chosenSound()).then((heard) => { if (heard) localStorage.setItem('rang', Date.now()); });
}

// Small synthesized sound effects (no files needed, works offline).
import { getState } from './store';

let ctx: AudioContext | null = null;
const ac = () => (ctx ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)());

function tone(freq: number, dur: number, type: OscillatorType = 'sine', gain = 0.12, when = 0, slideTo?: number) {
  try {
    toneInner(freq, dur, type, gain, when, slideTo);
  } catch {
    /* no audio output available */
  }
}

function toneInner(freq: number, dur: number, type: OscillatorType, gain: number, when: number, slideTo?: number) {
  const c = ac();
  if (c.state === 'suspended') c.resume();
  const t = c.currentTime + when;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}

const on = () => getState().settings.sfx;

export const sfx = {
  pop: () => on() && tone(520, 0.09, 'triangle', 0.1, 0, 880),
  tap: () => on() && tone(380, 0.05, 'sine', 0.06),
  good: () => {
    if (!on()) return;
    tone(660, 0.12, 'triangle', 0.12);
    tone(990, 0.18, 'triangle', 0.1, 0.09);
  },
  bad: () => {
    if (!on()) return;
    tone(220, 0.2, 'sawtooth', 0.05, 0, 150);
  },
  level: () => {
    if (!on()) return;
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.1, i * 0.1));
  },
  tick: () => on() && tone(1200, 0.03, 'square', 0.03),
  whoosh: () => on() && tone(200, 0.25, 'sine', 0.05, 0, 900),
};

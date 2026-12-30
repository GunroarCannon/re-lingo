// Browser APIs jsdom doesn't have.
class FakeUtterance {
  text: string;
  lang = '';
  rate = 1;
  pitch = 1;
  voice: unknown = null;
  onend: (() => void) | null = null;
  onerror: (() => void) | null = null;
  constructor(t: string) {
    this.text = t;
  }
}
const voices = [
  { name: 'Kyoko', lang: 'ja-JP', localService: true },
  { name: 'Alice', lang: 'it-IT', localService: true },
  { name: 'Samantha', lang: 'en-US', localService: true },
];
Object.assign(globalThis, {
  SpeechSynthesisUtterance: FakeUtterance,
  speechSynthesis: {
    getVoices: () => voices,
    speak: (u: FakeUtterance) => setTimeout(() => u.onend?.(), 5),
    cancel: () => {},
    onvoiceschanged: null,
  },
});
class FakeAudio {
  src: string;
  currentTime = 0;
  playbackRate = 1;
  readyState = 1;
  onended: (() => void) | null = null;
  onerror: (() => void) | null = null;
  onloadedmetadata: (() => void) | null = null;
  constructor(src: string) {
    this.src = src;
  }
  play() {
    setTimeout(() => this.onended?.(), 5);
    return Promise.resolve();
  }
  pause() {}
}
Object.assign(globalThis, { Audio: FakeAudio });
(window as unknown as { confirm: () => boolean }).confirm = () => true;
Element.prototype.scrollIntoView = function () {};
window.matchMedia =
  window.matchMedia ||
  ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false }) as unknown as MediaQueryList);
import { MotionGlobalConfig } from 'motion/react';
MotionGlobalConfig.skipAnimations = true;
import { vi } from 'vitest';
vi.mock('canvas-confetti', () => ({ default: () => Promise.resolve() }));

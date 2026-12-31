import type { AudioClip, LangId } from '../content/types';
import { PACKS, stripRuby } from './packs';
import { bankKeys, getRecording } from './db';
import { getState } from './store';
import { asset } from './assets';

export type SoundSource = 'native' | 'bank' | 'tts' | 'approx' | 'none';

// One shared element: iOS only lets an element play outside a tap once it has been "unlocked".
const player: HTMLAudioElement | null = typeof Audio !== 'undefined' ? new Audio() : null;
if (player) player.preload = 'auto';
let stopTimer: number | undefined;
let pending: (() => void) | null = null;
let unlocked = false;

/** Call on the first tap anywhere: lets later sounds play without a tap (iOS / Safari). */
export function unlockAudio() {
  if (unlocked || !player) return;
  unlocked = true;
  try {
    player.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
    player.play().catch(() => {});
    if ('speechSynthesis' in window) speechSynthesis.speak(new SpeechSynthesisUtterance(' '));
    const sess = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
    if (sess) sess.type = 'playback'; // Safari 17+: plays even with the silent switch on
  } catch {
    /* ignore */
  }
}

// ---------- Cancellable sequences ----------
// stopAll() ends the current sound, but an await chain (model, then me, then...) would carry on.
// Sequences check a shared counter between steps so leaving a card or step ends the whole chain.
let seqId = 0;
/** Stop all sound and end any running sequence. Call when leaving a card or a step. */
export function cancelSequences() {
  seqId++;
  stopAll();
}
/** Run steps one after another; stops as soon as another sequence starts or cancelSequences() runs. */
export async function playSequence(steps: (() => Promise<unknown>)[]): Promise<boolean> {
  const me = ++seqId;
  for (const step of steps) {
    if (seqId !== me) return false;
    await step();
  }
  return seqId === me;
}
export const wait = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));

export function stopAll() {
  const p = pending;
  pending = null;
  player?.pause();
  window.clearTimeout(stopTimer);
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  p?.();
}

function playUrl(url: string, rate: number, start?: number, end?: number): Promise<void> {
  stopAll();
  return new Promise((resolve) => {
    if (!player) return resolve();
    const a = player;
    const done = () => {
      if (pending === done) pending = null;
      window.clearTimeout(stopTimer);
      a.onended = a.onerror = a.onloadedmetadata = a.onplaying = null;
      a.pause();
      resolve();
    };
    pending = done;
    a.onended = done;
    a.onerror = done;
    a.src = url + (start != null ? `#t=${start}${end != null ? ',' + end : ''}` : '');
    a.playbackRate = rate;
    (a as HTMLAudioElement & { preservesPitch?: boolean }).preservesPitch = true;
    const begin = () => {
      if (start != null && Math.abs(a.currentTime - start) > 0.3) {
        try {
          a.currentTime = start;
        } catch {
          /* not seekable yet */
        }
      }
      // Time a segment from when sound really starts, so short clips aren't cut off while decoding.
      if (end != null)
        a.onplaying = () => {
          a.onplaying = null;
          window.clearTimeout(stopTimer);
          stopTimer = window.setTimeout(done, ((end - (start ?? 0)) / rate) * 1000 + 120);
        };
      a.play().catch(done);
    };
    if (a.readyState >= 1) begin();
    else a.onloadedmetadata = begin;
    // Safety net: never hang.
    window.setTimeout(() => pending === done && a.paused && done(), 15000);
  });
}

/** Play a native clip (optionally a segment of a longer file). */
export function playClip(clip: AudioClip, rate = 1): Promise<void> {
  return playUrl(asset(clip.src), rate, clip.start, clip.end);
}

export async function playBlob(blob: Blob, rate = 1): Promise<void> {
  const url = URL.createObjectURL(blob);
  await playUrl(url, rate);
  URL.revokeObjectURL(url);
}

// ---------- Text to speech ----------

let voices: SpeechSynthesisVoice[] = [];
const voiceSubs = new Set<() => void>();
export const onVoices = (f: () => void) => {
  voiceSubs.add(f);
  return () => {
    voiceSubs.delete(f);
  };
};
function loadVoices() {
  if (!('speechSynthesis' in window)) return;
  const next = speechSynthesis.getVoices();
  // Only tell listeners when the list really changed (they re-render on it).
  if (next.length === voices.length && next.every((v, i) => v === voices[i])) return;
  voices = next;
  voiceSubs.forEach((f) => f());
}
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices();
  speechSynthesis.onvoiceschanged = loadVoices;
  // Safari often never fires voiceschanged, so look again a few times at startup.
  let tries = 0;
  const poll = () => {
    loadVoices();
    if (!voices.length && tries++ < 20) window.setTimeout(poll, tries < 10 ? 400 : 2000);
  };
  window.setTimeout(poll, 300);
}

const PREFERRED_JA = ['Kyoko', 'O-ren', 'Haruka', 'Ayumi', 'Ichiro', 'Sayaka', 'Nanami', 'Google 日本語', 'Keita', 'Otoya', 'Hattori'];

export function pickVoice(lang: string): SpeechSynthesisVoice | undefined {
  const base = lang.slice(0, 2).toLowerCase();
  const matches = voices.filter((v) => v.lang.toLowerCase().replace('_', '-').startsWith(base));
  const offline = typeof navigator !== 'undefined' && !navigator.onLine;
  const pref = (v: SpeechSynthesisVoice) => {
    const i = PREFERRED_JA.findIndex((p) => v.name.includes(p));
    return i < 0 ? 50 : i;
  };
  // Local (offline-capable) voices first; online voices only while online.
  const ranked = matches
    .filter((v) => v.localService !== false || !offline)
    .sort((a, b) => (Number(!a.localService) - Number(!b.localService)) * 100 + (base === 'ja' ? pref(a) - pref(b) : 0));
  return ranked[0];
}

export function hasVoice(lang: string) {
  return !!pickVoice(lang);
}

async function speakRaw(text: string, voice: SpeechSynthesisVoice | undefined, lang: string, rate: number): Promise<void> {
  // Long text is spoken sentence by sentence: some engines cut off long utterances.
  const parts = text.length > 120 ? text.split(/(?<=[。！？.!?])\s*/).filter((x) => x.trim()) : [text];
  stopAll();
  let stopped = false;
  let finishCurrent: (() => void) | null = null;
  const me = () => {
    stopped = true;
    finishCurrent?.();
  };
  pending = me;
  for (const part of parts) {
    if (stopped) break;
    await new Promise<void>((resolve) => {
      if (!('speechSynthesis' in window)) return resolve();
      const u = new SpeechSynthesisUtterance(part);
      if (voice) u.voice = voice;
      u.lang = voice?.lang ?? lang;
      u.rate = rate;
      u.pitch = 1;
      let finished = false;
      const end = () => {
        if (!finished) {
          finished = true;
          finishCurrent = null;
          resolve();
        }
      };
      finishCurrent = end;
      u.onend = end;
      u.onerror = end;
      // Chrome sometimes never fires onend; guard with a timeout that respects the speed.
      window.setTimeout(end, (2000 + part.length * 220) / Math.max(0.4, rate));
      speechSynthesis.speak(u);
    });
  }
  if (pending === me) pending = null;
}

/**
 * Approximate Igbo with a voice the device does have. Italian/Spanish/Swahili spell
 * vowels much like Igbo, so we respell digraphs for them. Tones are NOT reproduced.
 */
export function igboRespell(text: string, target: 'it' | 'es' | 'sw' | 'plain'): string {
  let t = text.normalize('NFD').replace(/[\u0300\u0301\u0304]/g, '').normalize('NFC');
  t = t.replace(/ị/g, 'i').replace(/Ị/g, 'I').replace(/ọ/g, 'o').replace(/Ọ/g, 'O').replace(/ụ/g, 'u').replace(/Ụ/g, 'U');
  t = t.replace(/ṅ/g, 'n').replace(/Ṅ/g, 'N').replace(/\u0323/g, '');
  if (target === 'it') {
    // Placeholders keep the Igbo digraphs apart from the Italian spellings we create.
    t = t
      .replace(/ch/gi, '\u0001')
      .replace(/sh/gi, '\u0002')
      .replace(/j/gi, '\u0003')
      .replace(/gh([aou])/gi, 'g$1')
      .replace(/g(?!h)([ie])/gi, 'gh$1')
      .replace(/kw/gi, 'qu')
      .replace(/gw/gi, 'gu')
      .replace(/ny/gi, 'gn')
      .replace(/k([ie])/gi, 'ch$1')
      .replace(/k/gi, 'c')
      .replace(/\u0001([aou])/g, 'ci$1')
      .replace(/\u0001/g, 'c')
      .replace(/\u0002([aou])/g, 'sci$1')
      .replace(/\u0002/g, 'sc')
      .replace(/\u0003([aou])/g, 'gi$1')
      .replace(/\u0003/g, 'g')
      .replace(/y/gi, 'i')
      .replace(/w/gi, 'u');
  } else if (target === 'es') {
    t = t.replace(/sh/gi, 'ch').replace(/j/gi, 'y').replace(/ny/gi, 'ñ').replace(/gh/gi, 'g').replace(/w/gi, 'u');
  }
  return t;
}

function approxVoice(): { voice?: SpeechSynthesisVoice; target: 'it' | 'es' | 'sw' | 'plain'; lang: string } | null {
  const ig = pickVoice('ig');
  if (ig) return { voice: ig, target: 'plain', lang: 'ig-NG' };
  const yo = pickVoice('yo');
  if (yo) return { voice: yo, target: 'plain', lang: yo.lang };
  const sw = pickVoice('sw');
  if (sw) return { voice: sw, target: 'sw', lang: sw.lang };
  const it = pickVoice('it');
  if (it) return { voice: it, target: 'it', lang: it.lang };
  const es = pickVoice('es');
  if (es) return { voice: es, target: 'es', lang: es.lang };
  return null;
}

export interface SayOpts {
  lang: LangId;
  text: string; // display text (furigana markup allowed)
  speech?: string; // what to speak if different (kana reading)
  audio?: string; // native clip key
  bankKey?: string; // item key to look up in the Voice Bank
  rate?: number;
}

/** Which source would play for this item. */
export function soundSource(o: SayOpts): SoundSource {
  if (o.audio && PACKS[o.lang].audio[o.audio]) return 'native';
  if (o.bankKey && bankKeys.has(o.bankKey)) return 'bank';
  if (o.lang === 'ja') return hasVoice('ja') ? 'tts' : 'none';
  if (getState().settings.approxIgboVoice && approxVoice()) return 'approx';
  return 'none';
}

/** Say something in the target language, using the best source we have. */
export async function say(o: SayOpts): Promise<SoundSource> {
  const rate = o.rate ?? getState().settings.speechRate;
  const src = soundSource(o);
  if (src === 'native') {
    await playClip(PACKS[o.lang].audio[o.audio!], Math.max(0.6, Math.min(1.2, rate + 0.1)));
    return src;
  }
  if (src === 'bank') {
    const rec = await getRecording('bank:' + o.bankKey);
    if (rec) {
      await playBlob(rec.blob, Math.max(0.6, rate + 0.1));
      return src;
    }
  }
  const plain = o.speech ?? stripRuby(o.text);
  if (src === 'tts') {
    await speakRaw(plain, pickVoice('ja'), 'ja-JP', rate);
    return src;
  }
  if (src === 'approx') {
    const a = approxVoice()!;
    await speakRaw(igboRespell(plain, a.target), a.voice, a.lang, rate * 0.95);
    return src;
  }
  return 'none';
}

/** Speak English (for the "listen to meaning" option and hints). */
export async function sayEnglish(text: string) {
  await speakRaw(text, pickVoice('en'), 'en-US', 1);
}

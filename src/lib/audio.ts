import type { AudioClip, LangId } from '../content/types';
import { PACKS, stripRuby } from './packs';
import { bankKeys, getRecording } from './db';
import { getState } from './store';
import { asset } from './assets';

export type SoundSource = 'native' | 'bank' | 'tts' | 'approx' | 'none';

let current: HTMLAudioElement | null = null;
let stopTimer: number | undefined;

export function stopAll() {
  if (current) {
    current.pause();
    current = null;
  }
  window.clearTimeout(stopTimer);
  if ('speechSynthesis' in window) speechSynthesis.cancel();
}

/** Play a native clip (optionally a segment of a longer file). */
export function playClip(clip: AudioClip, rate = 1): Promise<void> {
  stopAll();
  return new Promise((resolve) => {
    const a = new Audio(asset(clip.src));
    current = a;
    a.playbackRate = rate;
    (a as HTMLAudioElement & { preservesPitch?: boolean }).preservesPitch = true;
    const done = () => {
      window.clearTimeout(stopTimer);
      a.pause();
      resolve();
    };
    a.onended = done;
    a.onerror = done;
    const begin = () => {
      if (clip.start != null) a.currentTime = clip.start;
      a.play().catch(done);
      if (clip.end != null) {
        const ms = ((clip.end - (clip.start ?? 0)) / rate) * 1000;
        stopTimer = window.setTimeout(done, ms + 60);
      }
    };
    if (a.readyState >= 1) begin();
    else a.onloadedmetadata = begin;
  });
}

export async function playBlob(blob: Blob, rate = 1): Promise<void> {
  stopAll();
  const url = URL.createObjectURL(blob);
  const a = new Audio(url);
  current = a;
  a.playbackRate = rate;
  await new Promise<void>((resolve) => {
    a.onended = () => resolve();
    a.onerror = () => resolve();
    a.play().catch(() => resolve());
  });
  URL.revokeObjectURL(url);
}

// ---------- Text to speech ----------

let voices: SpeechSynthesisVoice[] = [];
function loadVoices() {
  if (!('speechSynthesis' in window)) return;
  voices = speechSynthesis.getVoices();
}
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices();
  speechSynthesis.onvoiceschanged = loadVoices;
}

const PREFERRED_JA = ['Nanami', 'Google 日本語', 'Kyoko', 'O-ren', 'Haruka', 'Ayumi', 'Keita', 'Otoya', 'Hattori'];

export function pickVoice(lang: string): SpeechSynthesisVoice | undefined {
  if (!voices.length) loadVoices();
  const base = lang.slice(0, 2).toLowerCase();
  const matches = voices.filter((v) => v.lang.toLowerCase().replace('_', '-').startsWith(base));
  if (base === 'ja') {
    for (const p of PREFERRED_JA) {
      const v = matches.find((m) => m.name.includes(p));
      if (v) return v;
    }
  }
  return matches.find((v) => v.localService) ?? matches[0];
}

export function hasVoice(lang: string) {
  return !!pickVoice(lang);
}

function speakRaw(text: string, voice: SpeechSynthesisVoice | undefined, lang: string, rate: number): Promise<void> {
  return new Promise((resolve) => {
    if (!('speechSynthesis' in window)) return resolve();
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    if (voice) u.voice = voice;
    u.lang = voice?.lang ?? lang;
    u.rate = rate;
    u.pitch = 1;
    let finished = false;
    const end = () => {
      if (!finished) {
        finished = true;
        resolve();
      }
    };
    u.onend = end;
    u.onerror = end;
    // Chrome sometimes never fires onend; guard with a timeout.
    window.setTimeout(end, 1500 + text.length * 180);
    speechSynthesis.speak(u);
  });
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
    stopAll();
    await speakRaw(plain, pickVoice('ja'), 'ja-JP', rate);
    return src;
  }
  if (src === 'approx') {
    const a = approxVoice()!;
    stopAll();
    await speakRaw(igboRespell(plain, a.target), a.voice, a.lang, rate * 0.95);
    return src;
  }
  return 'none';
}

/** Speak English (for the "listen to meaning" option and hints). */
export async function sayEnglish(text: string) {
  stopAll();
  await speakRaw(text, pickVoice('en'), 'en-US', 1);
}

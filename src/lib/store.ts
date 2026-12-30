import { useSyncExternalStore } from 'react';
import type { LangId } from '../content/types';
import type { SrsCard } from './srs';

export type HintMode = 'en' | 'mix' | 'target';

export interface Settings {
  sessionMinutes: number; // 5 | 10 | 15 | 20 | 30
  hintMode: HintMode; // English hints, both, or target-language immersion
  furigana: 'on' | 'auto' | 'off'; // auto = hide on kanji you have reviewed well
  romaji: boolean | 'auto'; // auto = only on kana you can't read yet
  kanaPace: 'sprint' | 'steady'; // sprint = up to a whole session of new kana, steady = 3 a session
  speechRate: number; // 0.6 .. 1.1
  approxIgboVoice: boolean; // robot fallback voice when no native Igbo audio exists
  sfx: boolean;
  reduceMotion: boolean;
  reminderTime: string; // "19:30" or ""
  dailyGoalMin: number;
  newPerSession: number;
}

export interface CheckIn {
  date: string; // YYYY-MM-DD
  at: number; // ms
  lang: LangId;
  minutes: number;
  mood: number; // 1..5
  hard: string[]; // tags the learner picked
  note: string;
  xp: number;
  correct: number;
  total: number;
}

export interface LangProgress {
  unit: number; // index of current unit
  introduced: string[]; // item keys already taught
  doneDialogues: string[];
  doneStories: string[];
  doneReadings: string[];
}

export interface State {
  v: 1;
  onboarded: boolean;
  lang: LangId;
  name: string;
  xp: number;
  streak: number;
  bestStreak: number;
  lastStudyDate: string; // YYYY-MM-DD
  minutesByDate: Record<string, number>;
  checkins: CheckIn[];
  cards: Record<string, SrsCard>;
  progress: Record<LangId, LangProgress>;
  settings: Settings;
  badges: string[];
}

const KEY = 'relingo.state.v1';

const freshProgress = (): LangProgress => ({ unit: 0, introduced: [], doneDialogues: [], doneStories: [], doneReadings: [] });

const defaults: State = {
  v: 1,
  onboarded: false,
  lang: 'ig',
  name: '',
  xp: 0,
  streak: 0,
  bestStreak: 0,
  lastStudyDate: '',
  minutesByDate: {},
  checkins: [],
  cards: {},
  progress: { ig: freshProgress(), ja: freshProgress() },
  settings: {
    sessionMinutes: 15,
    hintMode: 'en',
    furigana: 'on',
    romaji: 'auto',
    kanaPace: 'sprint',
    speechRate: 0.9,
    approxIgboVoice: true,
    sfx: true,
    reduceMotion: false,
    reminderTime: '',
    dailyGoalMin: 15,
    newPerSession: 7,
  },
  badges: [],
};

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredClone(defaults);
    const s = JSON.parse(raw) as Partial<State>;
    return {
      ...structuredClone(defaults),
      ...s,
      settings: { ...defaults.settings, ...(s.settings ?? {}) },
      progress: {
        ig: { ...freshProgress(), ...(s.progress?.ig ?? {}) },
        ja: { ...freshProgress(), ...(s.progress?.ja ?? {}) },
      },
    } as State;
  } catch {
    return structuredClone(defaults);
  }
}

let state: State = load();
const listeners = new Set<() => void>();

export function getState() {
  return state;
}

let storageWarned = false;
export function setState(fn: (s: State) => State | void) {
  const draft = structuredClone(state);
  const out = fn(draft) ?? draft;
  state = out;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Private mode or a full disk: progress lives only in memory, so warn once.
    if (!storageWarned) {
      storageWarned = true;
      window.dispatchEvent(new CustomEvent('relingo:toast', { detail: 'Progress can’t be saved on this device right now. Export a backup in Settings.' }));
    }
  }
  listeners.forEach((l) => l());
}

export function useStore<T>(sel: (s: State) => T): T {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => sel(state),
  );
}

export const useSettings = () => useStore((s) => s.settings);

export function today(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function daysBetween(a: string, b: string): number {
  if (!a || !b) return Infinity;
  const da = new Date(a + 'T00:00:00');
  const db = new Date(b + 'T00:00:00');
  return Math.round((db.getTime() - da.getTime()) / 86400000);
}

/** Record study time and keep the streak up to date. */
export function logStudy(minutes: number, xp: number) {
  setState((s) => {
    const t = today();
    const gap = daysBetween(s.lastStudyDate, t);
    if (gap === 0) {
      /* same day */
    } else if (gap === 1) s.streak += 1;
    else s.streak = 1;
    if (s.streak === 0) s.streak = 1;
    s.bestStreak = Math.max(s.bestStreak, s.streak);
    s.lastStudyDate = t;
    s.minutesByDate[t] = (s.minutesByDate[t] ?? 0) + minutes;
    s.xp += xp;
  });
}

/** Streak shown on the home screen: drops to 0 once a whole day is missed. */
export function liveStreak(s: State): number {
  const gap = daysBetween(s.lastStudyDate, today());
  return gap <= 1 ? s.streak : 0;
}

export function exportState(): string {
  return JSON.stringify(state, null, 1);
}

export function importState(json: string) {
  const s = JSON.parse(json) as State;
  if (s.v !== 1 || !s.progress) throw new Error('Not a Re:Lingo backup');
  const d = structuredClone(defaults);
  setState(() => ({
    ...d,
    ...s,
    settings: { ...d.settings, ...s.settings },
    // Older backups may lack newer progress fields.
    progress: { ig: { ...d.progress.ig, ...s.progress.ig }, ja: { ...d.progress.ja, ...s.progress.ja } },
  }));
}

/** Start over. Voice Bank recordings live in IndexedDB and are kept. */
export function resetAll() {
  try {
    for (const k of Object.keys(localStorage)) if (k.startsWith('relingo.') && k !== KEY) localStorage.removeItem(k);
  } catch {
    /* ignore */
  }
  setState(() => structuredClone(defaults));
}

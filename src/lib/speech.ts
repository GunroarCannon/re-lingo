// Optional speech recognition (browser feature; in Chrome it needs the internet).
// Used to give a rough "did you say it?" score for Japanese. Igbo is not supported by browsers.
type SR = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
  onerror: (e: { error: string }) => void;
  onend: () => void;
};

const Ctor = (): (new () => SR) | undefined =>
  (window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR }).SpeechRecognition ??
  (window as unknown as { webkitSpeechRecognition?: new () => SR }).webkitSpeechRecognition;

export const canRecognize = (lang: string) => !!Ctor() && lang.startsWith('ja') && navigator.onLine;

export function recognize(lang: string): { promise: Promise<string[]>; stop: () => void } {
  const C = Ctor();
  if (!C) return { promise: Promise.resolve([]), stop: () => {} };
  const r = new C();
  r.lang = lang;
  r.interimResults = false;
  r.maxAlternatives = 5;
  let out: string[] = [];
  const promise = new Promise<string[]>((resolve) => {
    r.onresult = (e) => {
      out = Array.from(e.results[0] ?? []).map((a) => a.transcript);
    };
    r.onerror = () => resolve(out);
    r.onend = () => resolve(out);
  });
  r.start();
  return { promise, stop: () => r.stop() };
}

const kataToHira = (s: string) => s.replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
const clean = (s: string) => kataToHira(s).replace(/[\s。、！？!?,.「」ー〜・]/g, '');

/** Similarity 0..1 between what was heard and the target (kana or kanji). */
export function similarity(heard: string[], targets: string[]): number {
  let best = 0;
  for (const h of heard)
    for (const t of targets) {
      const a = clean(h);
      const b = clean(t);
      if (!a || !b) continue;
      const d = lev(a, b);
      best = Math.max(best, 1 - d / Math.max(a.length, b.length));
    }
  return best;
}

function lev(a: string, b: string): number {
  const m = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) m[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return m[a.length][b.length];
}

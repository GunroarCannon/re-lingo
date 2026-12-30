// Pitch-accent line for Japanese words. Accent data: Kanjium (Uros O.), CC BY-SA 4.0.
import pitchMap from '../content/ja/pitch.json';

const pitch = pitchMap as Record<string, number>;
export const pitchOf = (wordId: string): number | undefined => pitch[wordId];

const SMALL = 'ゃゅょぁぃぅぇぉャュョァィゥェォ';

/** Split kana into morae: small ya/yu/yo and small vowels join the mora before them. */
export function morae(kana: string): string[] {
  const out: string[] = [];
  for (const c of kana) {
    if (SMALL.includes(c) && out.length) out[out.length - 1] += c;
    else if (/[\u3040-\u30ffー]/.test(c)) out.push(c);
  }
  return out;
}

/** High/low for each mora, plus the following particle. 0 = flat (heiban), 1 = head-high, n = drop after mora n. */
export function pattern(n: number, count: number): boolean[] {
  return Array.from({ length: count + 1 }, (_, i) => {
    const m = i + 1; // 1-based mora; m === count + 1 is the particle
    if (n === 0) return m !== 1;
    if (n === 1) return m === 1;
    return m !== 1 && m <= n;
  });
}

const NAMES = ['flat (heiban)', 'high first (atamadaka)', 'drop in the middle (nakadaka)', 'drop after the word (odaka)'];

export function PitchLine({ reading, accent }: { reading: string; accent: number }) {
  const ms = morae(reading);
  if (!ms.length) return null;
  const hl = pattern(accent, ms.length);
  const kind = accent === 0 ? 0 : accent === 1 ? 1 : accent === ms.length ? 3 : 2;
  return (
    <div className="pitch-line" title={`Pitch: ${NAMES[kind]}`}>
      <div className="pl-row">
        {ms.map((m, i) => (
          <span key={i} className={`pl-m ${hl[i] ? 'hi' : 'lo'} ${hl[i] && !hl[i + 1] ? 'drop' : ''}`}>
            {m}
          </span>
        ))}
        <span className={`pl-m particle ${hl[ms.length] ? 'hi' : 'lo'}`}>(が)</span>
      </div>
      <small>{NAMES[kind]}</small>
    </div>
  );
}

import { useState } from 'react';
import { kanaWords } from '../content/ja/kanaWords';
import { say } from '../lib/audio';
import { getState } from '../lib/store';
import { Eye, Volume2 } from './Icon';
import { shuffle } from './ui';

const SMALL = 'ゃゅょャュョァィゥェォ';

/** Can this word be read with only the kana introduced so far? */
export function readable(word: string, known: Set<string>): boolean {
  const cs = [...word];
  for (let i = 0; i < cs.length; i++) {
    const c = cs[i];
    const next = cs[i + 1];
    if (next && SMALL.includes(next)) {
      if (!known.has(`ja:k:${c}${next}`)) return false;
      i++;
      continue;
    }
    if (!known.has(`ja:k:${c}`)) return false;
  }
  return true;
}

export function readableWords(introduced?: string[]) {
  const known = new Set(introduced ?? getState().progress.ja.introduced);
  return kanaWords.filter(([k]) => readable(k, known));
}

/** Real words made only of kana you know: read, then tap to check. */
export function KanaReads({ max = 6, pool }: { max?: number; pool?: [string, string, string][] }) {
  // Picked once, so the words stay put while the learner reads and taps them.
  const [words] = useState(() => shuffle(pool ?? readableWords()).slice(0, max));
  const [open, setOpen] = useState<string[]>([]);
  if (!words.length) return <div className="hint">Learn a few more kana and real words will show up here.</div>;
  return (
    <div className="kana-reads">
      {words.map(([k, r, m]) => {
        const shown = open.includes(k);
        return (
          <button
            key={k}
            className={`kana-read ${shown ? 'on' : ''}`}
            onClick={() => {
              if (!shown) setOpen([...open, k]);
              say({ lang: 'ja', text: k });
            }}
          >
            <span className="lang-ja" lang="ja">
              {k}
            </span>
            {shown ? (
              <small>
                {r} · {m}
              </small>
            ) : (
              <small className="muted">
                <Eye size={12} /> read it, then tap
              </small>
            )}
            {shown && <Volume2 size={14} />}
          </button>
        );
      })}
    </div>
  );
}

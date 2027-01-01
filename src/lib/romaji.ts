import { PACKS, rubyToKana } from './packs';
import { strength } from './srs';

let table: Map<string, string> | null = null;
function kanaTable() {
  if (table) return table;
  table = new Map();
  for (const k of PACKS.ja.kana ?? []) table.set(k.char, k.romaji);
  return table;
}

const SMALL = 'ゃゅょャュョぁぃぅぇぉァィゥェォ';

/** Kana (and furigana markup) to plain romaji, for reading help. Longest match first; っ doubles the next consonant, ー repeats the vowel. */
export function toRomaji(text: string): string {
  const t = kanaTable();
  const cs = [...rubyToKana(text)];
  let out = '';
  let double = false;
  for (let i = 0; i < cs.length; i++) {
    const c = cs[i];
    if (c === 'っ' || c === 'ッ') {
      double = true;
      continue;
    }
    if (c === 'ー') {
      const v = out.match(/[aeiou]$/);
      if (v) out += v[0];
      continue;
    }
    let r: string | undefined;
    if (cs[i + 1] && SMALL.includes(cs[i + 1]) && t.has(c + cs[i + 1])) {
      r = t.get(c + cs[i + 1]);
      i++;
    } else r = t.get(c);
    // The particles は and へ, marked off by a space or comma, are said "wa" and "e"; を is said "o".
    const after = cs[i + 1];
    if ((c === 'は' || c === 'へ') && (after === undefined || /[\s、]/.test(after)) && out && !/\s$/.test(out)) r = c === 'は' ? ' wa' : ' e';
    if (c === 'を') r = ' o';
    if (r === undefined) {
      out += c === '。' ? '. ' : c === '、' ? ', ' : c === '？' ? '? ' : c === '！' ? '! ' : c === '「' || c === '」' ? '"' : /\s/.test(c) ? ' ' : c;
      double = false;
      continue;
    }
    if (double) out += r.trim()[0] === 'c' ? 't' : r.trim()[0];
    double = false;
    out += r;
  }
  return out.replace(/\s+/g, ' ').trim();
}

/** Share of the kana in a text that the learner can already read (0 to 1). */
export function kanaShare(text: string): number {
  const cs = [...rubyToKana(text)].filter((c) => /[\u3041-\u3096\u30a1-\u30fa]/.test(c) && !SMALL.includes(c) && c !== 'っ' && c !== 'ッ');
  if (!cs.length) return 1;
  return cs.filter((c) => strength(`ja:k:${c}`) > 0.5).length / cs.length;
}

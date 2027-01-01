import { PACKS, rubyToKana } from './packs';
import { strength } from './srs';
import { getState } from './store';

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
  // Mark where furigana groups end: a は or へ right after a kanji word is almost always a particle.
  const cs = [...text.replace(/[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff々〆]+\[([^\]]+)\]/g, '\u0002$1\u0001')];
  let out = '';
  let double = false;
  let inRuby = false; // inside a furigana reading: never a particle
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
    const before = cs[i - 1];
    const particle =
      !inRuby &&
      (c === 'は' || c === 'へ') &&
      out &&
      !/\s$/.test(out) &&
      (after === undefined || /[\s、。！？」]/.test(after) || before === '\u0001' || /[\u30a1-\u30fa\u30fc]/.test(before ?? '') || /(に|で|と|から|まで|には|では)$/.test(cs.slice(Math.max(0, i - 2), i).join('')));
    const greeting = c === 'は' && /こん(にち|ばん)$/.test(cs.slice(Math.max(0, i - 4), i).join(''));
    if (particle || greeting) r = c === 'は' ? ' wa ' : ' e ';
    if (c === 'を') r = ' o ';
    if (r === undefined) {
      if (c === '\u0001' || c === '\u0002') {
        inRuby = c === '\u0002';
        continue;
      }
      out += c === '。' ? '. ' : c === '、' ? ', ' : c === '？' ? '? ' : c === '！' ? '! ' : c === '「' || c === '」' ? '"' : /\s/.test(c) ? ' ' : c;
      double = false;
      continue;
    }
    if (double) out += r.trim()[0] === 'c' ? 't' : r.trim()[0];
    double = false;
    // ん before a vowel or y is written n' so ほんや reads hon'ya, not honya.
    if (/n$/.test(out) && cs[i - 1] === 'ん' && /^[aeiouy]/.test(r)) out += "'";
    out += r;
  }
  return out.replace(/\s+/g, ' ').replace(/ ([.,?!])/g, '$1').trim();
}

/** Share of the kana in a text that the learner can already read (0 to 1). */
export function kanaShare(text: string): number {
  const cs = [...rubyToKana(text)].filter((c) => /[\u3041-\u3096\u30a1-\u30fa]/.test(c) && !SMALL.includes(c) && c !== 'っ' && c !== 'ッ');
  if (!cs.length) return 1;
  // Any kana you've been taught counts, even if its card is young: the hint is about what you've met.
  const intro = new Set(getState().progress.ja.introduced);
  return cs.filter((c) => intro.has(`ja:k:${c}`) || strength(`ja:k:${c}`) > 0.5).length / cs.length;
}

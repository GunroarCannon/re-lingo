import { igPack } from '../content/ig/pack';
import { jaPack } from '../content/ja/pack';
import type {
  Dialogue,
  GrammarPoint,
  KanaChar,
  KanjiChar,
  LangId,
  LangPack,
  Phrase,
  ReadingPassage,
  Story,
  Unit,
  Word,
} from '../content/types';

export const PACKS: Record<LangId, LangPack> = { ig: igPack, ja: jaPack };

export type ItemKind = 'w' | 'p' | 'k' | 'j';
/** A learnable item, tagged with its kind. */
export type Item =
  | { kind: 'w'; key: string; data: Word }
  | { kind: 'p'; key: string; data: Phrase }
  | { kind: 'k'; key: string; data: KanaChar }
  | { kind: 'j'; key: string; data: KanjiChar };

export interface PackIndex {
  pack: LangPack;
  items: Map<string, Item>;
  words: Map<string, Word>;
  phrases: Map<string, Phrase>;
  grammar: Map<string, GrammarPoint>;
  dialogues: Map<string, Dialogue>;
  stories: Map<string, Story>;
  readings: Map<string, ReadingPassage>;
  kana: Map<string, KanaChar>;
  kanji: Map<string, KanjiChar>;
  /** ordered list of item keys for each unit */
  unitItems: Map<string, string[]>;
  /** words and phrases by normalised text, to find native audio for chat and story lines */
  byText: Map<string, Item>;
}

export const normText = (s: string) =>
  stripRuby(s)
    .toLowerCase()
    .normalize('NFC')
    .replace(/[\s.,!?。、！？「」…'"“”’]/g, '');

export const itemKey = (lang: LangId, kind: ItemKind, id: string) => `${lang}:${kind}:${id}`;

const cache = new Map<LangId, PackIndex>();

export function indexPack(lang: LangId): PackIndex {
  const hit = cache.get(lang);
  if (hit) return hit;
  const pack = PACKS[lang];
  const items = new Map<string, Item>();
  const words = new Map(pack.words.map((w) => [w.id, w]));
  const phrases = new Map(pack.phrases.map((p) => [p.id, p]));
  const kana = new Map((pack.kana ?? []).map((k) => [k.char + '|' + k.script, k]));
  const kanaByChar = new Map((pack.kana ?? []).map((k) => [k.char, k]));
  const kanji = new Map((pack.kanji ?? []).map((k) => [k.char, k]));
  for (const w of pack.words) items.set(itemKey(lang, 'w', w.id), { kind: 'w', key: itemKey(lang, 'w', w.id), data: w });
  for (const p of pack.phrases) items.set(itemKey(lang, 'p', p.id), { kind: 'p', key: itemKey(lang, 'p', p.id), data: p });
  for (const k of pack.kana ?? []) items.set(itemKey(lang, 'k', k.char), { kind: 'k', key: itemKey(lang, 'k', k.char), data: k });
  for (const k of pack.kanji ?? []) items.set(itemKey(lang, 'j', k.char), { kind: 'j', key: itemKey(lang, 'j', k.char), data: k });

  const unitItems = new Map<string, string[]>();
  for (const u of pack.units) {
    const keys: string[] = [];
    // Kana first (reading foundation), then words, kanji, phrases.
    for (const c of u.kana ?? []) if (kanaByChar.has(c)) keys.push(itemKey(lang, 'k', c));
    for (const id of u.words) if (words.has(id)) keys.push(itemKey(lang, 'w', id));
    for (const c of u.kanji ?? []) if (kanji.has(c)) keys.push(itemKey(lang, 'j', c));
    // Long listening clips (a counted list, a whole conversation) are for the ear, not flashcards.
    for (const id of u.phrases) if (phrases.has(id) && !phrases.get(id)!.tags.includes('listening')) keys.push(itemKey(lang, 'p', id));
    unitItems.set(u.id, keys);
  }

  const byText = new Map<string, Item>();
  for (const it of items.values()) {
    if (it.kind !== 'w' && it.kind !== 'p') continue;
    const k = normText(it.kind === 'w' ? it.data.term : it.data.text);
    const prev = byText.get(k);
    // prefer the item with a native recording
    if (!prev || (!itemAudio(prev) && itemAudio(it))) byText.set(k, it);
  }

  const idx: PackIndex = {
    pack,
    byText,
    items,
    words,
    phrases,
    grammar: new Map(pack.grammar.map((g) => [g.id, g])),
    dialogues: new Map(pack.dialogues.map((d) => [d.id, d])),
    stories: new Map(pack.stories.map((s) => [s.id, s])),
    readings: new Map(pack.readings.map((r) => [r.id, r])),
    kana,
    kanji,
    unitItems,
  };
  cache.set(lang, idx);
  return idx;
}

export const unitOf = (lang: LangId, n: number): Unit | undefined => PACKS[lang].units[n];

/** The main written form of an item, for display. */
export function itemText(it: Item): string {
  switch (it.kind) {
    case 'w':
      return it.data.term;
    case 'p':
      return it.data.text;
    case 'k':
      return it.data.char;
    case 'j':
      return it.data.char;
  }
}

/** English meaning of an item. */
export function itemMeaning(it: Item): string {
  switch (it.kind) {
    case 'w':
      return it.data.meaning;
    case 'p':
      return it.data.meaning;
    case 'k':
      return it.data.romaji;
    case 'j':
      return it.data.meanings.slice(0, 2).join(', ');
  }
}

/** What to send to speech synthesis for this item. */
export function itemSpeech(it: Item): string {
  // Some engines read 〜 out loud ("kara"), so it never goes to speech.
  return rawSpeech(it).replace(/[〜~]/g, '');
}
function rawSpeech(it: Item): string {
  switch (it.kind) {
    case 'w':
      return it.data.reading && it.data.reading.length && /[ぁ-んァ-ン]/.test(it.data.reading) ? it.data.reading : stripRuby(it.data.term);
    case 'p':
      return it.data.reading && /[ぁ-んァ-ン]/.test(it.data.reading) ? it.data.reading : stripRuby(it.data.text);
    case 'k':
      return it.data.char;
    case 'j':
      return it.data.examples[0]?.reading ?? it.data.kun[0]?.replace('.', '') ?? it.data.on[0] ?? it.data.char;
  }
}

export const stripRuby = (s: string) => s.replace(/\[[^\]]*\]/g, '');
export const rubyToKana = (s: string) =>
  s.replace(/[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff々〆]+\[([^\]]+)\]/g, '$1');

export function itemEmoji(it: Item): string | undefined {
  if (it.kind === 'w') return it.data.emoji;
  return undefined;
}

export function itemAudio(it: Item): string | undefined {
  if (it.kind === 'w' || it.kind === 'p') return it.data.audio;
  return undefined;
}

function hash(s: string): string {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

/** Sound options for any line of text (chat, story, reading): uses a native clip or Voice Bank take when one exists. */
export function lineOpts(lang: LangId, text: string, reading?: string) {
  const it = indexPack(lang).byText.get(normText(text));
  return {
    lang,
    text,
    speech: reading ?? (lang === 'ja' ? rubyToKana(text) : undefined),
    audio: it ? itemAudio(it) : undefined,
    bankKey: it ? it.key : `${lang}:l:${hash(normText(text))}`,
  };
}

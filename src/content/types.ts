// Shared content schema for Re:Lingo. Every language pack exports a `LangPack`.
// Text fields in Japanese may use furigana markup: 漢字[かんじ] — the bracket
// holds the reading of the kanji run directly before it. Kana-only text needs no markup.

export type LangId = 'ig' | 'ja';

/** A single vocabulary item. */
export interface Word {
  id: string; // unique within the pack, e.g. "ig-w-nne" / "ja-w-mizu"
  term: string; // target-language spelling (Japanese may use furigana markup)
  reading?: string; // Japanese: kana reading. Igbo: tone-marked spelling if known, e.g. "àkwà"
  romaji?: string; // Japanese romanisation (Hepburn)
  meaning: string; // English gloss
  emoji?: string; // ONE emoji that pictures the word (used to pick a 3D sprite)
  tags: string[]; // e.g. ["food"], ["family"], ["greeting"]
  level: number; // 1 (first week) .. 10 (advanced)
  note?: string; // short English hint: usage, pronunciation, tone, politeness
  audio?: string; // key into the pack's audio clip map (only if a real recording exists)
}

/** A useful phrase or sentence. */
export interface Phrase {
  id: string;
  text: string; // target language (Japanese may use furigana markup)
  reading?: string; // Japanese kana reading of the whole phrase
  romaji?: string;
  meaning: string; // natural English
  literal?: string; // word-by-word gloss, e.g. "name my is Ada"
  tags: string[];
  level: number;
  note?: string;
  audio?: string;
}

export interface KanaChar {
  char: string; // あ
  romaji: string; // a
  script: 'hiragana' | 'katakana';
  group: string; // "vowels", "k", "s", ... "dakuten", "combo"
  mnemonic: string; // short, original English memory hook
}

export interface KanjiChar {
  char: string;
  meanings: string[];
  on: string[]; // katakana on'yomi
  kun: string[]; // hiragana kun'yomi
  jlpt: 'N5' | 'N4' | 'N3' | 'N2';
  strokes: number;
  mnemonic: string; // original memory hook built from shape/components
  examples: { word: string; reading: string; meaning: string }[];
}

export interface GrammarPoint {
  id: string;
  title: string; // "XはYです — X is Y"
  level: number;
  pattern: string;
  explanation: string; // 2–4 short English sentences, plain words
  examples: { text: string; reading?: string; romaji?: string; meaning: string }[];
}

/** A branching chat. The learner plays "you". */
export interface DialogueNode {
  speaker: 'npc' | 'you';
  text: string; // what is said (npc line) or the model answer (you line)
  reading?: string;
  romaji?: string;
  meaning: string;
  /** For npc nodes: the next node id (usually a "you" choice node) */
  next?: string;
  /** For "you" nodes: options to pick/say. Exactly one or more correct. */
  choices?: {
    text: string;
    reading?: string;
    romaji?: string;
    meaning: string;
    correct: boolean;
    feedback?: string; // English: why right/wrong
    next: string; // node id
  }[];
  end?: boolean;
}

export interface Dialogue {
  id: string;
  title: string;
  level: number;
  scene: string; // emoji for the place, e.g. "🛒"
  npc: { name: string; emoji: string }; // e.g. { name: "Mama Nkechi", emoji: "👩🏾" }
  intro: string; // English: the situation and the goal
  start: string; // first node id
  nodes: Record<string, DialogueNode>;
}

/** A picture-book story: each page is a scene made of emoji sprites plus a line of text. */
export interface StoryPage {
  scene: string[]; // 1–4 emoji codes that act out the page (each shown as a drawn picture, see scripts/picmap.mjs)
  bg: 'day' | 'night' | 'market' | 'home' | 'nature' | 'school' | 'city' | 'rain';
  text: string;
  reading?: string;
  romaji?: string;
  meaning: string;
  gloss?: { w: string; m: string }[]; // tap-to-translate key words
}

export interface Story {
  id: string;
  title: string; // target-language title
  titleEn: string;
  level: number;
  cover: string; // emoji
  pages: StoryPage[];
  questions: { q: string; options: string[]; answer: number }[]; // English comprehension checks
}

/** A graded reading passage (mostly Japanese). */
export interface ReadingPassage {
  id: string;
  title: string;
  level: number; // 1 kana only, 2 kana + few kanji w/ furigana, ... 5 no furigana
  text: string; // with furigana markup where level allows
  translation: string;
  questions: { q: string; options: string[]; answer: number }[];
}

/** A unit groups what a run of 15-minute sessions teaches, in order. */
export interface Unit {
  id: string;
  title: string; // English
  goal: string; // English "can-do" statement: "Greet an elder and ask how they are"
  level: number;
  words: string[]; // Word ids
  phrases: string[]; // Phrase ids
  grammar?: string[]; // GrammarPoint ids
  dialogue?: string; // Dialogue id
  story?: string; // Story id
  reading?: string; // ReadingPassage id
  kana?: string[]; // KanaChar.char values introduced in this unit (Japanese)
  kanji?: string[]; // KanjiChar.char values introduced in this unit (Japanese)
}

export interface AudioClip {
  src: string; // path under /audio/
  start?: number; // seconds (for segments inside a longer file)
  end?: number;
  text: string;
  credit: string;
}

export interface LangPack {
  id: LangId;
  name: string; // "Igbo"
  native: string; // "Asụsụ Igbo"
  flag: string;
  ttsLang: string; // BCP-47 for speech synthesis, e.g. "ja-JP"
  intro: string; // English: how this course works, 2–3 sentences
  tips: string[]; // pronunciation / learning tips in English
  words: Word[];
  phrases: Phrase[];
  grammar: GrammarPoint[];
  dialogues: Dialogue[];
  stories: Story[];
  readings: ReadingPassage[];
  units: Unit[];
  kana?: KanaChar[];
  kanji?: KanjiChar[];
  audio: Record<string, AudioClip>;
}

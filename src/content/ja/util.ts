// Small helpers for writing the Japanese pack.
// Furigana markup: 漢字[かんじ] — the bracket reads the kanji run right before it.

const RUBY = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff々〆]+\[([^\]]+)\]/g;

/** Turn furigana markup into a plain kana reading: 日本語[にほんご]です → にほんごです */
export const toKana = (s: string): string => s.replace(RUBY, '$1');

/** Strip the readings and keep the kanji: 日本語[にほんご]です → 日本語です */
export const stripRuby = (s: string): string => s.replace(/\[[^\]]*\]/g, '');

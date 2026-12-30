import type { LangPack } from '../types';
import { kana } from './kana';
import { kanji } from './kanji';
import { words } from './words';
import { phrases } from './phrases';
import { grammar } from './grammar';
import { dialogues } from './dialogues';
import { stories } from './stories';
import { readings } from './readings';
import { units } from './units';

export const jaPack: LangPack = {
  id: 'ja',
  name: 'Japanese',
  native: '日本語',
  flag: '🇯🇵',
  ttsLang: 'ja-JP',
  intro:
    'Start with the sounds and hiragana, then add katakana and kanji a few at a time, so you can listen, speak and read from day one. Each 15-minute session mixes spaced review, new words, shadowing the audio, a role-play chat and a short story or reading. Hints and explanations are in English, and furigana sits over every kanji until the advanced readings.',
  tips: [
    'Pitch, not stress: Japanese words rise and fall in pitch instead of being stressed. はし is "chopsticks" when it falls (HA-shi) and "bridge" when it rises (ha-SHI). Copy the melody you hear instead of adding English stress.',
    'Every kana is one beat. Long vowels (おかあさん, コーヒー) take two beats, and cutting them short can change the word: おばさん is "aunt", おばあさん is "grandmother".',
    'Small っ is a one-beat pause before the next consonant: きって (stamp) vs きて (come). Get your mouth ready, hold for a beat, then release.',
    'ん is a full beat of its own. Give it time: きんえん (no smoking) is four beats, きねん (memorial) is three.',
    'Particles are signposts that come AFTER a word: は topic, が subject, を object, に time or destination, で place or means. Spot the particles and the sentence structure falls into place.',
    'As particles, は, へ and を are read "wa", "e" and "o". Everywhere else they keep their normal sounds.',
    'The verb comes last. Listen to the end of the sentence for the action, the tense and whether it\'s negative — 食べます and 食べません only differ in the last beats.',
    'Shadowing: play a line, then speak along with it about half a second behind. Start slow, copy the rhythm and melody first and the words second. Three rounds of one line beat one careful reading.',
    'Furigana are the small kana printed over kanji to show how they\'re read. Read the kana first, then glance at the kanji — over time your eyes will pick up the kanji alone.',
    'Learn kanji by their parts. Many are built from smaller pieces: 休 is a person (亻) leaning on a tree (木), "rest". One memory hook per part makes hundreds of kanji manageable.',
    'Polite です/ます is the safe default with strangers, staff and anyone older. Switch to casual plain forms with friends, family and anyone who talks casually to you first.',
    'Japanese leaves out what\'s obvious: "I", "you" and even the object often disappear. 行きますか？ on its own means "Are you going?" — let context fill the gaps.',
    'Use aizuchi, the small listening noises like うん, そうですね, へえ and なるほど. Japanese listeners give them often, and silence can sound as if you\'ve stopped following.',
    'Fifteen minutes every day beats two hours once a week. Spaced review brings words back just before you\'d forget them, so protect the daily streak.',
  ],
  words,
  phrases,
  grammar,
  dialogues,
  stories,
  readings,
  units,
  kana,
  kanji,
  audio: {},
};

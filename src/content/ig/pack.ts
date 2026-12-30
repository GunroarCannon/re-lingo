import type { LangPack } from '../types';
import { igAudio } from './audio';
import { igWords } from './words';
import { igPhrases } from './phrases';
import { igGrammar } from './grammar';
import { igDialogues } from './dialogues';
import { igStories } from './stories';
import { igReadings } from './readings';
import { igUnits } from './units';

export const igPack: LangPack = {
  id: 'ig',
  name: 'Igbo',
  native: 'Asụsụ Igbo',
  flag: '🇳🇬',
  ttsLang: 'ig-NG',
  intro:
    'This course trains your ear first: every 15-minute session reviews old words, adds a few new ones, has you listen and shadow real voices, then puts you in a short chat and a picture story. Lessons are in Standard Igbo (Igbo Izugbe), the shared written form; family and neighbours may say some words a little differently, and that is fine. Clips marked with a speaker icon are native recordings — copy their rhythm and pitch, not just the letters.',
  tips: [
    'Tone changes meaning. akwa can be àkwà (bed), ákwà (cloth), àkwá (egg) or ákwá (crying). Everyday writing leaves tones out, so train your ear with the akwa recordings.',
    'Dotted vowels ị ọ ụ are "open" versions of i o u: relax your jaw and tongue a little. ọ is close to the o in "law", ụ close to the u in "put".',
    'Listen for vowel harmony: small words change to match the verb. You will hear ọ dị but o riri, achọrọ m but enwere m.',
    'm and n can be whole syllables on their own. Mba is m-ba, Ndo is n-do, nne is n-ne — give the hum its own beat.',
    'gb and kp are single sounds made with the lips closed and the back of the tongue raised at the same time, then released together. Try "gb" in Igbo and "kp" in akpụ.',
    'ṅ is the "ng" in "singer", even at the start of a word: ṅụọ (drink). gh is a soft, breathy g, and nw / gw / kw are said with rounded lips.',
    'Speech runs words together. Aha m bụ sounds like "aham bụ", na ụlọ becomes n\'ụlọ, and a vowel at the end of one word often merges into the next.',
    'Listen for the frame, not every word: na- means "is …ing", ga- means "will", -ghị means "not", and a question word (gịnị, ebee, olee, ole) usually comes first.',
    'Real conversations mix in English, especially for food, shopping and technology. Catch the Igbo frame around the English words.',
    'Greet elders first and fully: Ndeewo plus a title like Nna, Mama or Daddy. Ask after their family before you get to your business.',
    'Use the Voice Bank: ask a relative or neighbour to record a phrase in their own accent, then shadow them. Hearing someone you know is the fastest way to tune in to how your community speaks.',
    'Ask, ask, ask: "Gịnị bụ … n\'Igbo?" (What is … in Igbo?) and "Jiri nwayọọ kwuo" (Please speak slowly). Onye ajụjụ adịghị efu ụzọ — one who asks never loses the way.',
  ],
  words: igWords,
  phrases: igPhrases,
  grammar: igGrammar,
  dialogues: igDialogues,
  stories: igStories,
  readings: igReadings,
  units: igUnits,
  audio: igAudio,
};

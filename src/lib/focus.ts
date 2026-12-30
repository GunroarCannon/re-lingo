// Turns recent check-ins into gentle adjustments for the next session.
import type { LangId } from '../content/types';
import { getState } from './store';

export interface Focus {
  listen: boolean; // "Hearing it" felt hard
  speak: boolean; // "Speaking" felt hard
  memory: boolean; // "Remembering words" or low mood: fewer new items, more review
  tones: boolean; // Igbo tones / Japanese pitch
  kanji: boolean;
  reading: boolean;
  grammar: boolean;
  reasons: string[];
}

export function focus(lang: LangId): Focus {
  const recent = getState()
    .checkins.filter((c) => c.lang === lang)
    .slice(-3);
  const has = (h: string) => recent.some((c) => c.hard.includes(h));
  const lowMood = recent.filter((c) => c.mood <= 2).length >= 2;
  const f: Focus = {
    listen: has('Hearing it'),
    speak: has('Speaking'),
    memory: has('Remembering words') || lowMood,
    tones: has('Tones / pitch') || has('Pitch accent'),
    kanji: has('Kanji'),
    reading: has('Reading'),
    grammar: has('Grammar'),
    reasons: [],
  };
  if (f.listen) f.reasons.push('more listening');
  if (f.speak) f.reasons.push('more speaking out loud');
  if (f.memory) f.reasons.push(lowMood ? 'a lighter load and more review' : 'fewer new words and more review');
  if (f.tones) f.reasons.push(lang === 'ig' ? 'a tone ear round' : 'pitch and melody');
  if (f.kanji) f.reasons.push('kanji readings');
  if (f.reading) f.reasons.push('reading');
  if (f.grammar) f.reasons.push('the latest grammar pattern again');
  return f;
}

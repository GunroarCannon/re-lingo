// Spaced repetition with FSRS (open-spaced-repetition/ts-fsrs, MIT).
import { createEmptyCard, fsrs, generatorParameters, Rating, State as FState, type Card, type Grade } from 'ts-fsrs';
import type { LangId } from '../content/types';
import { getState, setState } from './store';

/** Card as stored in localStorage (dates as ISO strings). */
export interface SrsCard extends Omit<Card, 'due' | 'last_review'> {
  due: string;
  last_review?: string;
  seen: number; // times answered in total
  right: number; // times answered right
}

const scheduler = fsrs(generatorParameters({ enable_fuzz: true, request_retention: 0.9 }));

const toCard = (c: SrsCard): Card => ({
  ...c,
  due: new Date(c.due),
  last_review: c.last_review ? new Date(c.last_review) : undefined,
});
const fromCard = (c: Card, prev?: SrsCard): SrsCard => ({
  ...c,
  due: c.due.toISOString(),
  last_review: c.last_review ? c.last_review.toISOString() : undefined,
  seen: prev?.seen ?? 0,
  right: prev?.right ?? 0,
});

export { Rating };

/** Start tracking a newly taught item. */
export function addCard(key: string) {
  setState((s) => {
    if (!s.cards[key]) s.cards[key] = fromCard(createEmptyCard(new Date()));
  });
}

/** Grade an answer. */
export function grade(key: string, rating: Grade) {
  setState((s) => {
    // Only items that were taught get scheduled; practice on others doesn't fill the review queue.
    if (!s.cards[key]) return;
    const prev = s.cards[key];
    const next = scheduler.next(toCard(prev), new Date(), rating).card;
    const out = fromCard(next, prev);
    out.seen = prev.seen + 1;
    out.right = prev.right + (rating === Rating.Again ? 0 : 1);
    s.cards[key] = out;
  });
}

/** Item keys due for review now, most overdue first. */
/** Extra practice outside the schedule: only a miss, or a card that was already due, changes the schedule.
 *  Drilling a word right after learning it would otherwise push its next review too far out. */
export function gradePractice(key: string, rating: Grade) {
  const c = getState().cards[key];
  if (!c) return;
  if (rating === Rating.Again || new Date(c.due) <= new Date()) grade(key, rating);
}

export function dueKeys(lang: LangId, now = new Date()): string[] {
  const cards = getState().cards;
  return Object.entries(cards)
    .filter(([k, c]) => k.startsWith(lang + ':') && new Date(c.due) <= now)
    .sort((a, b) => new Date(a[1].due).getTime() - new Date(b[1].due).getTime())
    .map(([k]) => k);
}

/** Strength from 0 to 1 for showing mastery (based on stability in days). */
export function strength(key: string): number {
  const c = getState().cards[key];
  if (!c) return 0;
  if (c.state === FState.New) return 0.05;
  return Math.max(0.1, Math.min(1, Math.log10(1 + c.stability) / Math.log10(1 + 60)));
}

export function knownCount(lang: LangId): number {
  return Object.entries(getState().cards).filter(([k, c]) => k.startsWith(lang + ':') && c.stability >= 3).length;
}

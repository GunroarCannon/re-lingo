import type { LangId } from '../content/types';
import { indexPack } from './packs';
import { setState } from './store';

/** Move to the next unit once its items, its chat and its story/reading are done. `unit === units.length` means the course is complete. */
export function syncUnit(lang: LangId) {
  const idx = indexPack(lang);
  setState((s) => {
    const p = s.progress[lang];
    const known = new Set(p.introduced);
    while (p.unit < idx.pack.units.length) {
      const u = idx.pack.units[p.unit];
      const keys = idx.unitItems.get(u.id) ?? [];
      const allItems = keys.every((k) => known.has(k));
      const extrasDone = (!u.dialogue || p.doneDialogues.includes(u.dialogue)) && (!u.story || p.doneStories.includes(u.story) || (!!u.reading && p.doneReadings.includes(u.reading)));
      if (allItems && extrasDone) p.unit += 1;
      else break;
    }
  });
}


const LDKEY = 'relingo.lastDone';
export const lastDone = (): Record<string, number> => {
  try {
    return JSON.parse(localStorage.getItem(LDKEY) ?? '{}');
  } catch {
    return {};
  }
};
export const markDone = (id: string) => {
  try {
    localStorage.setItem(LDKEY, JSON.stringify({ ...lastDone(), [id]: Date.now() }));
  } catch {
    /* ignore */
  }
};


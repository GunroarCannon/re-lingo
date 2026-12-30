import { describe, expect, it } from 'vitest';
import { PACKS, indexPack } from '../lib/packs';
import type { LangId } from '../content/types';
import { igboRespell } from '../lib/audio';

for (const lang of ['ig', 'ja'] as LangId[]) {
  describe(`${lang} pack`, () => {
    const pack = PACKS[lang];
    const idx = indexPack(lang);
    it('every unit has items', () => {
      for (const u of pack.units) expect(idx.unitItems.get(u.id)!.length).toBeGreaterThan(0);
    });
    it('dialogues can always reach an end', () => {
      for (const d of pack.dialogues) {
        expect(d.nodes[d.start], d.id).toBeTruthy();
        // walk correct answers
        let id = d.start;
        let steps = 0;
        while (steps++ < 60) {
          const n = d.nodes[id];
          expect(n, `${d.id}:${id}`).toBeTruthy();
          if (n.end) break;
          if (n.choices) {
            const c = n.choices.find((x) => x.correct);
            expect(c, `${d.id}:${id} has a correct choice`).toBeTruthy();
            id = c!.next;
          } else if (n.next) id = n.next;
          else break;
        }
        expect(steps).toBeLessThan(60);
      }
    });
    it('audio keys exist', () => {
      for (const w of [...pack.words, ...pack.phrases]) if (w.audio) expect(pack.audio[w.audio], w.id).toBeTruthy();
    });
    it('story questions are valid', () => {
      for (const s of [...pack.stories, ...pack.readings]) for (const q of s.questions) expect(q.answer).toBeLessThan(q.options.length);
    });
  });
}

describe('igbo respelling', () => {
  it('maps digraphs for an Italian voice', () => {
    expect(igboRespell('Kedu ka ị mere?', 'it').toLowerCase()).toBe('Chedu ca i mere?'.toLowerCase());
    expect(igboRespell('Ji', 'it').toLowerCase()).toBe('Gi'.toLowerCase());
    expect(igboRespell('Chukwu', 'it').toLowerCase()).toBe('Ciuquu'.toLowerCase());
    expect(igboRespell('Nnọọ', 'it').toLowerCase()).toBe('Nnoo'.toLowerCase());
  });
});

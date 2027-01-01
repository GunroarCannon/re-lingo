import { expect, it } from 'vitest';
import { indexPack, PACKS } from '../lib/packs';

// Words in a story should be taught by the time the story comes up, or glossed on the page.
const norm = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300\u0301\u0304]/g, '').normalize('NFC').replace(/[’']/g, "'");
const toks = (s: string) =>
  norm(s)
    .replace(/[.,!?;:"“”()…]/g, ' ')
    .split(/\s+/)
    .flatMap((t) => t.split(/(?<=^n')|(?<=^m')/))
    .map((t) => t.replace(/^-+|-+$/g, ''))
    .filter(Boolean);
const NAMES = new Set(['ada', 'obi', 'chioma', 'nnamdi', 'nkechi', 'mama', 'emeka', 'chinedu', 'sam']);

it('Igbo stories are at the learner’s level: early ones fully taught, later ones glossed', () => {
  const idx = indexPack('ig');
  const known = new Set<string>();
  const problems: string[] = [];
  PACKS.ig.units.forEach((u, ui) => {
    for (const k of idx.unitItems.get(u.id) ?? []) {
      const it = idx.items.get(k)!;
      toks(it.kind === 'w' ? it.data.term : it.kind === 'p' ? it.data.text : '').forEach((t) => known.add(t));
    }
    for (const g of u.grammar ?? []) idx.grammar.get(g)?.examples.forEach((e) => toks(e.text).forEach((t) => known.add(t)));
    if (!u.story) return;
    const st = idx.stories.get(u.story)!;
    st.pages.forEach((p, pi) => {
      const gl = new Set((p.gloss ?? []).flatMap((g) => toks(g.w)));
      for (const t of toks(p.text)) {
        if (known.has(t) || NAMES.has(t)) continue;
        if (ui < 3) problems.push(`${u.story} page ${pi + 1}: "${t}" is not taught by unit ${ui + 1}`);
        else if (!gl.has(t)) problems.push(`${u.story} page ${pi + 1}: "${t}" is neither taught nor glossed`);
      }
    });
  });
  // Stories outside a unit come up for replay once the unit level reaches theirs: glossed by then too.
  const knownAt: Set<string>[] = [];
  const acc = new Set<string>();
  PACKS.ig.units.forEach((u) => {
    for (const k of idx.unitItems.get(u.id) ?? []) {
      const it = idx.items.get(k)!;
      toks(it.kind === 'w' ? it.data.term : it.kind === 'p' ? it.data.text : '').forEach((t) => acc.add(t));
    }
    for (const g of u.grammar ?? []) idx.grammar.get(g)?.examples.forEach((e) => toks(e.text).forEach((t) => acc.add(t)));
    knownAt.push(new Set(acc));
  });
  for (const st of PACKS.ig.stories) {
    const ui = PACKS.ig.units.findIndex((u) => u.level >= st.level);
    const kn = knownAt[Math.max(0, ui)];
    st.pages.forEach((p, pi) => {
      const gl = new Set((p.gloss ?? []).flatMap((g) => toks(g.w)));
      for (const t of toks(p.text)) if (!kn.has(t) && !NAMES.has(t) && !gl.has(t)) problems.push(`${st.id} page ${pi + 1}: "${t}" (first eligible at unit ${ui + 1})`);
    });
  }
  expect(problems).toEqual([]);
});

it('every kana reading word can be read once all kana are known', async () => {
  const { kanaWords } = await import('../content/ja/kanaWords');
  const { readable } = await import('../components/KanaReads');
  const all = new Set([...indexPack('ja').items.keys()]);
  expect(kanaWords.filter(([k]) => !readable(k, all)).map(([k]) => k)).toEqual([]);
  // and the first unit's kana already unlock some words
  const u1 = new Set((indexPack('ja').unitItems.get(PACKS.ja.units[0].id) ?? []).filter((k) => k.includes(':k:')));
  expect(kanaWords.filter(([k]) => readable(k, u1)).length).toBeGreaterThan(8);
});

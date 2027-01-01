// Adds furigana to kanji inside English notes, feedback and grammar text, using readings the course already gives for the same word.
// Words with more than one reading in the course are left alone. Run: node scripts/add-note-furigana.mjs write
import fs from 'node:fs';
const files = ['src/content/ja/phrases.ts', 'src/content/ja/words.ts', 'src/content/ja/dialogues.ts', 'src/content/ja/grammar.ts', 'src/content/ja/stories.ts', 'src/content/ja/readings.ts', 'src/content/ja/kanji.ts'];
const all = files.map((f) => fs.readFileSync(f, 'utf8')).join('\n');
const map = new Map();
for (const m of all.matchAll(/([\u4e00-\u9fff々]+)\[([\u3040-\u309f]+)\]/g)) {
  const k = m[1];
  if (!map.has(k)) map.set(k, new Set());
  map.get(k).add(m[2]);
}
// ambiguous readings are left alone
const uniq = new Map([...map].filter(([, v]) => v.size === 1).map(([k, v]) => [k, [...v][0]]));
uniq.set('泊', 'はく');
let fixed = 0, left = new Map(); const singles = [];
const dry = process.argv[2] !== 'write';
for (const f of ['src/content/ja/phrases.ts', 'src/content/ja/words.ts', 'src/content/ja/dialogues.ts', 'src/content/ja/grammar.ts']) {
  const src = fs.readFileSync(f, 'utf8');
  const out = src.replace(/'((?:[^'\\]|\\.)*)'/g, (whole, str) => {
    if (!/[a-z]{3,}/.test(str)) return whole; // only English strings (notes, feedback, explanations)
    const s2 = str.replace(/([\u4e00-\u9fff々]+)(?!\[)/g, (run) => {
      if (uniq.has(run)) {
        fixed++;
        if (run.length === 1) singles.push(run + uniq.get(run) + ' <' + str.slice(0, 60) + '>');
        return `${run}[${uniq.get(run)}]`;
      }
      left.set(run, (left.get(run) ?? 0) + 1);
      return run;
    });
    return `'${s2}'`;
  });
  if (!dry) fs.writeFileSync(f, out);
}
console.log(singles.join('\n'));
console.log('annotated', fixed, 'left', [...left].length, [...left].slice(0, 60).map(([k, n]) => k + n).join(' '));

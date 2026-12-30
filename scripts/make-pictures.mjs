// Builds public/pics/*.svg and src/content/sprites.json from scripts/picmap.mjs.
// Objects: Lucide icons (ISC) on a coloured badge. People: DiceBear "Adventurer" by Lisa Wischofsky (CC BY 4.0).
// Run: npm i --no-save @dicebear/core@9 @dicebear/adventurer@9 && node scripts/make-pictures.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { CUSTOM, MAP } from './picmap.mjs';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const iconDir = path.join(root, 'node_modules/lucide-react/dist/esm/icons');
const out = path.join(root, 'public/pics');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

const BG = { food: '#ffcf9e', nature: '#aef0bd', animal: '#ffe07a', place: '#c7bdff', thing: '#9fe3ff', body: '#ffbfd4', feel: '#fff09a', sign: '#d6ccff', time: '#ffcdec', travel: '#acdcff' };
const INK = '#2a1660';
// Fills for icons whose colour is the point (colour words, hearts, sun, stars).
const FILL = {
  '⚪': '#ffffff', '⚫': '#262033', '🔴': '#e53950', '🟡': '#ffd23f', '🟢': '#35b46a', '🔵': '#2f86e8',
  '❤': '#ff4f6d', '💕': '#ff7aa2', '💛': '#ffd23f', '☀': '#ffc93c', '🌞': '#ffc93c', '⭐': '#ffd23f', '🌟': '#ffd23f', '🤩': '#ffd23f', '🍊': '#ff9f2e', '🍌': '#ffe14d', '🔥': '#ff8a3d', '🌶': '#ff4f3d', '💧': '#6cc8ff', '🍯': '#ffb52e',
};

const esc = (s) => String(s).replace(/"/g, '&quot;');
async function iconNode(name) {
  if (name.startsWith('custom:')) return CUSTOM[name.slice(7)];
  const mod = await import(path.join(iconDir, name + '.mjs'));
  if (!mod.__iconData) {
    const re = fs.readFileSync(path.join(iconDir, name + '.mjs'), 'utf8').match(/from '\.\/([\w-]+)\.mjs'/);
    if (re) return iconNode(re[1]);
    throw new Error('No icon data for ' + name);
  }
  return mod.__iconData.node;
}
const nodeToSvg = (node, attrs = '') =>
  node
    .map(([tag, a]) => {
      const at = Object.entries(a).filter(([k]) => k !== 'key' && k !== '_text').map(([k, v]) => `${k}="${esc(v)}"`).join(' ');
      return a._text != null ? `<${tag} ${at} ${attrs}>${a._text}</${tag}>` : `<${tag} ${at} ${attrs}/>`;
    })
    .join('');

async function objectSvg(icon, group, fill) {
  const node = await iconNode(icon);
  const body = nodeToSvg(node);
  const fillLayer = fill ? `<g fill="${fill}" stroke="none">${nodeToSvg(node)}</g>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><circle cx="48" cy="51" r="42" fill="${INK}" opacity=".22"/><circle cx="48" cy="47" r="42" fill="${BG[group] ?? BG.thing}"/><circle cx="36" cy="30" r="12" fill="#fff" opacity=".35"/><g transform="translate(20 19) scale(2.333)">${fillLayer}<g fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${body}</g></g></svg>`;
}

// ---- people ----
let createAvatar, adventurer;
try {
  ({ createAvatar } = require('@dicebear/core'));
  adventurer = require('@dicebear/adventurer');
} catch {
  console.error('Install @dicebear/core@9 and @dicebear/adventurer@9 first (see the top of this file).');
  process.exit(1);
}
const SKIN = { dark: ['763900', '8a4a12'], light: ['f2d3b1', 'ecad80'] };
const P = {
  oldman: { hair: ['short05'], hairColor: ['afafaf'], glasses: ['variant02'], glassesProbability: 100, features: ['mustache'], featuresProbability: 100, bg: '#c7bdff' },
  oldwoman: { hair: ['long05'], hairColor: ['afafaf'], glasses: ['variant03'], glassesProbability: 100, bg: '#ffbfd4' },
  man: { hair: ['short04'], hairColor: ['0e0e0e'], bg: '#9fe3ff' },
  woman: { hair: ['long16'], hairColor: ['0e0e0e'], earringsProbability: 100, bg: '#ffcf9e' },
  boy: { hair: ['short11'], hairColor: ['0e0e0e'], features: ['blush'], featuresProbability: 100, bg: '#aef0bd' },
  girl: { hair: ['long03'], hairColor: ['0e0e0e'], features: ['blush'], featuresProbability: 100, bg: '#fff09a' },
  child: { hair: ['short14'], hairColor: ['562306'], features: ['freckles'], featuresProbability: 100, bg: '#ffe07a' },
  baby: { hair: ['short19'], hairColor: ['562306'], features: ['blush'], featuresProbability: 100, bg: '#ffcdec' },
  adult: { hair: ['short02'], hairColor: ['6a4e35'], bg: '#d6ccff' },
  worker: { hair: ['short08'], hairColor: ['0e0e0e'], bg: '#ffcf9e', badge: 'hard-hat' },
  dancer: { hair: ['long21'], hairColor: ['0e0e0e'], bg: '#ffbfd4', badge: 'music' },
  princess: { hair: ['long10'], hairColor: ['562306'], bg: '#ffcdec', badge: 'crown' },
  prince: { hair: ['short07'], hairColor: ['0e0e0e'], bg: '#c7bdff', badge: 'crown' },
  cook: { hair: ['long14'], hairColor: ['0e0e0e'], bg: '#ffcf9e', badge: 'chef-hat' },
  office: { hair: ['short03'], hairColor: ['0e0e0e'], bg: '#9fe3ff', badge: 'briefcase' },
  pilot: { hair: ['short06'], hairColor: ['0e0e0e'], bg: '#acdcff', badge: 'plane' },
  doctor: { hair: ['long07'], hairColor: ['0e0e0e'], bg: '#aef0bd', badge: 'stethoscope' },
  student: { hair: ['short12'], hairColor: ['0e0e0e'], bg: '#fff09a', badge: 'graduation-cap' },
  teacher: { hair: ['long12'], hairColor: ['562306'], glasses: ['variant02'], glassesProbability: 100, bg: '#d6ccff', badge: 'book-open' },
};
async function personSvg(kind, tone) {
  const { bg, badge, ...opts } = P[kind];
  const av = createAvatar(adventurer, { seed: kind + tone, skinColor: [SKIN[tone][tone === 'dark' ? kind.length % 2 : 0]], earringsProbability: 0, glassesProbability: 0, featuresProbability: 0, mouth: ['variant05', 'variant22', 'variant25', 'variant28', 'variant01'], eyes: ['variant01', 'variant02', 'variant09', 'variant10', 'variant12', 'variant19', 'variant24', 'variant25', 'variant26'], eyebrows: ['variant10', 'variant06'], ...opts }).toString();
  const inner = av.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  const vb = (av.match(/viewBox="([^"]+)"/) ?? [])[1] ?? '0 0 762 762';
  const w = +vb.split(' ')[2];
  let badgeSvg = '';
  if (badge) {
    const node = await iconNode(badge);
    badgeSvg = `<circle cx="76" cy="76" r="17" fill="#fff" stroke="${INK}" stroke-width="2.5"/><g transform="translate(64.5 64.5) scale(.96)" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${nodeToSvg(node)}</g>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><defs><clipPath id="c"><circle cx="48" cy="47" r="42"/></clipPath></defs><circle cx="48" cy="51" r="42" fill="${INK}" opacity=".22"/><circle cx="48" cy="47" r="42" fill="${bg}"/><g clip-path="url(#c)"><g transform="translate(4 6) scale(${88 / w})">${inner}</g></g>${badgeSvg}</svg>`;
}

// Every emoji code used anywhere in the course content gets a picture.
const contentFiles = [];
(function walk(d) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) walk(p);
    else if (/\.(ts|tsx)$/.test(f)) contentFiles.push(p);
  }
})(path.join(root, 'src/content'));
const used = new Set();
const seg = new Intl.Segmenter();
for (const f of contentFiles) for (const { segment: g } of seg.segment(fs.readFileSync(f, 'utf8'))) if (/\p{Extended_Pictographic}/u.test(g)) used.add(g.replace(/\uFE0F/g, ''));
const norm = (e) => e.replace(/[\u{1F3FB}-\u{1F3FF}\uFE0F]/gu, '');
const result = {};
const made = new Set();
const missing = [];
for (const e of used) {
  const v = MAP[norm(e).replace(/\u200d$/, '')];
  if (!v) {
    missing.push(e);
    continue;
  }
  let file;
  if (v.startsWith('P:')) {
    const kind = v.slice(2);
    const tone = /[\u{1F3FD}-\u{1F3FF}]/u.test(e) ? 'dark' : 'light';
    file = `p-${kind}-${tone}`;
    if (!made.has(file)) fs.writeFileSync(path.join(out, file + '.svg'), await personSvg(kind, tone));
  } else {
    const [icon, group] = v.split('|');
    const fill = FILL[norm(e)];
    file = (fill ? `${icon}-${fill.slice(1)}` : `${icon}-${group}`).replace('custom:', 'c-');
    if (!made.has(file)) fs.writeFileSync(path.join(out, file + '.svg'), await objectSvg(icon, group, fill));
  }
  made.add(file);
  result[e] = file;
}
fs.writeFileSync(path.join(root, 'src/content/sprites.json'), JSON.stringify(result));
console.log(Object.keys(result).length, 'pictures,', made.size, 'files');
if (missing.length) console.log('No picture for:', missing.join(' '));

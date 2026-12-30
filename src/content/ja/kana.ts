import type { KanaChar } from '../types';

type Row = [char: string, romaji: string, mnemonic: string];

const make = (script: KanaChar['script'], group: string, rows: Row[]): KanaChar[] =>
  rows.map(([char, romaji, mnemonic]) => ({ char, romaji, script, group, mnemonic }));

// ---------- Hiragana: basic 46 ----------
const hiraBasic: [string, Row[]][] = [
  ['vowels', [
    ['あ', 'a', 'A cross with a big swirl: an acrobat tumbling and shouting "Ahh!"'],
    ['い', 'i', 'Two little strokes side by side, like two eels: "ee".'],
    ['う', 'u', 'A dash above a hook: someone bent over a sore tummy going "oooh".'],
    ['え', 'e', 'A dash over a zigzag dancer kicking out a leg: "eh?"'],
    ['お', 'o', 'Like あ but with a dash flying off: "Oh! My hat blew away!"'],
  ]],
  ['k', [
    ['か', 'ka', 'A blade swinging with a spark beside it: "ka-chop!"'],
    ['き', 'ki', 'A post with two crossbars and a curl at the bottom: an old key.'],
    ['く', 'ku', 'An open beak, a pigeon going "coo".'],
    ['け', 'ke', 'A post beside a cross: a keg with a tap.'],
    ['こ', 'ko', 'Two short strokes curled toward each other, like two coiled worms: "co-il".'],
  ]],
  ['s', [
    ['さ', 'sa', 'A cross and a scoop below: a sailor holding up a big spoon of salt.'],
    ['し', 'shi', 'One long fishhook: she is fishing — "shi".'],
    ['す', 'su', 'A bar with a loop that swings down: a swing on a swing set — "su".'],
    ['せ', 'se', 'A cross with a bent arm: someone waving and saying "say cheese".'],
    ['そ', 'so', 'A zigzag like a thread going up and down as you sew — "so".'],
  ]],
  ['t', [
    ['た', 'ta', 'Looks like a "t" standing next to a little "a": ta.'],
    ['ち', 'chi', 'A cross with a big round belly: a cheerleader puffing out their chest — "chi".'],
    ['つ', 'tsu', 'One big wave: a tsunami rolling in — "tsu".'],
    ['て', 'te', 'A bar with a cord hanging down: an old telephone wire — "te".'],
    ['と', 'to', 'A toe with a splinter stuck in it — "to".'],
  ]],
  ['n', [
    ['な', 'na', 'A cross, a dot and a knot: someone tying a knot — "na".'],
    ['に', 'ni', 'A post next to two short lines: a knee with two kneecaps — "ni".'],
    ['ぬ', 'nu', 'Tangled noodles with a loop at the end — "nu-dles".'],
    ['ね', 'ne', 'A stem whose tail curls into a loop: a cat\'s curly tail (neko) — "ne".'],
    ['の', 'no', 'One big swirl, like a "no entry" sign — "no".'],
  ]],
  ['h', [
    ['は', 'ha', 'A post beside a cross with a loop: someone laughing "ha!" by a door.'],
    ['ひ', 'hi', 'A wide grin with cheeks pushed up: "hee hee".'],
    ['ふ', 'fu', 'Four scattered strokes like the peak and slopes of Mount Fuji — "fu".'],
    ['へ', 'he', 'A small hill: "heh", just step over it.'],
    ['ほ', 'ho', 'Like は with an extra bar: a home with a chimney — "ho".'],
  ]],
  ['m', [
    ['ま', 'ma', 'Two bars on a post with a loop at the bottom: a mailbox on a pole — "ma".'],
    ['み', 'mi', 'A loopy "21" — "me, at 21".'],
    ['む', 'mu', 'A cow face with a curled tail and a horn dot: "moo".'],
    ['め', 'me', 'A tangled knot shaped like an eye — and 目 (eye) is read "me".'],
    ['も', 'mo', 'A fishhook with two bars: catching more and more fish — "mo".'],
  ]],
  ['y', [
    ['や', 'ya', 'A yak\'s horn and face poking out sideways — "ya".'],
    ['ゆ', 'yu', 'A U-turn with a line through it: "U".'],
    ['よ', 'yo', 'A yo-yo dropping from a little hook — "yo".'],
  ]],
  ['r', [
    ['ら', 'ra', 'A dash for an ear and a round body: a rabbit — "ra".'],
    ['り', 'ri', 'Two reeds bending in the wind — "ri".'],
    ['る', 'ru', 'Like ろ but with a loop: a loop-the-loop route — "ru".'],
    ['れ', 're', 'A stem with a leg kicking out: a dancer reaching — "re".'],
    ['ろ', 'ro', 'A road that zigzags and ends with no loop — "ro".'],
  ]],
  ['w', [
    ['わ', 'wa', 'Like ね but with no loop: a wasp\'s stinger curling — "wa".'],
    ['を', 'o', 'A person stretching with a big sweep; used almost only for the object particle, said "o".'],
  ]],
  ['n-final', [
    ['ん', 'n', 'Looks like a handwritten "n" — the only kana that is just a consonant.'],
  ]],
];

// ---------- Katakana: basic 46 ----------
const kataBasic: [string, Row[]][] = [
  ['vowels', [
    ['ア', 'a', 'An axe head on a handle: "Ah!"'],
    ['イ', 'i', 'A leaning easel with one leg: "ee".'],
    ['ウ', 'u', 'Like う with a little roof on top: "oo" under shelter.'],
    ['エ', 'e', 'An I-beam, like an elevator shaft: "eh".'],
    ['オ', 'o', 'A person with arms flung out shouting "Oh!"'],
  ]],
  ['k', [
    ['カ', 'ka', 'The same blade as か, without the spark: "ka".'],
    ['キ', 'ki', 'A key with two teeth: "ki".'],
    ['ク', 'ku', 'A cook\'s hat flopping over: "ku".'],
    ['ケ', 'ke', 'A tilted letter K: the tap on a keg — "ke".'],
    ['コ', 'ko', 'A corner opening to the left, like the corner of a box: "co-rner".'],
  ]],
  ['s', [
    ['サ', 'sa', 'A saddle on two posts: "sa".'],
    ['シ', 'shi', 'Two drops stacked on the LEFT and a stroke sweeping UP: she smiles, eyes looking up.'],
    ['ス', 'su', 'A swing hanging from a bar: "su".'],
    ['セ', 'se', 'Like せ with its bottom curve trimmed off: "se".'],
    ['ソ', 'so', 'Two strokes falling DOWN from the top, like a needle stab when you sew: "so".'],
  ]],
  ['t', [
    ['タ', 'ta', 'Like ク with a slash inside: a table knife cutting — "ta".'],
    ['チ', 'chi', 'A small tree with a cheeky tilted top: "chi".'],
    ['ツ', 'tsu', 'Three drops on TOP falling down like a tsunami splash: "tsu".'],
    ['テ', 'te', 'A telephone pole with a crossbar and a wire: "te".'],
    ['ト', 'to', 'A totem post with one branch: "to".'],
  ]],
  ['n', [
    ['ナ', 'na', 'A cross with a curved blade: a knife — "na".'],
    ['ニ', 'ni', 'Two lines: ni means two.'],
    ['ヌ', 'nu', 'Chopsticks crossing over a noodle: "nu".'],
    ['ネ', 'ne', 'A net hanging on a pole: "ne".'],
    ['ノ', 'no', 'A single slash: "No!"'],
  ]],
  ['h', [
    ['ハ', 'ha', 'Two strokes spreading out like a burst of laughter: "ha".'],
    ['ヒ', 'hi', 'A heel kicking to the left: "hi".'],
    ['フ', 'fu', 'A hook like the spout of a funnel: "fu".'],
    ['ヘ', 'he', 'The same little hill as へ: "he".'],
    ['ホ', 'ho', 'A cross with two dots: a holy cross — "ho".'],
  ]],
  ['m', [
    ['マ', 'ma', 'A triangle-shaped mask: "ma".'],
    ['ミ', 'mi', 'Three lines — and "three" is mittsu: "mi".'],
    ['ム', 'mu', 'A cow\'s nose with a nostril: "moo".'],
    ['メ', 'me', 'An X marking the spot: "me".'],
    ['モ', 'mo', 'Like も, straightened: more bars on a post — "mo".'],
  ]],
  ['y', [
    ['ヤ', 'ya', 'Like や without the dot: "ya".'],
    ['ユ', 'yu', 'A U-shaped bend lying on its side: "yu".'],
    ['ヨ', 'yo', 'A backwards E: "Yo!"'],
  ]],
  ['r', [
    ['ラ', 'ra', 'A lid on a rabbit hutch: "ra".'],
    ['リ', 'ri', 'Like り, straighter: two reeds — "ri".'],
    ['ル', 'ru', 'Two tree roots, one kicking outward: "ru".'],
    ['レ', 're', 'A check mark like an "L": "re".'],
    ['ロ', 'ro', 'A square, like a road sign: "ro".'],
  ]],
  ['w', [
    ['ワ', 'wa', 'A hood or a wave curling over: "wa".'],
    ['ヲ', 'o', 'Like ワ with an extra bar; rare, used for the particle in old or stylised text: "o".'],
  ]],
  ['n-final', [
    ['ン', 'n', 'Like ソ, but the long stroke sweeps UP from the bottom: "n".'],
  ]],
];

// ---------- Dakuten / handakuten (generated hooks) ----------
const dakuten = (pairs: [string, string, string, string][], kind: 'ten' | 'maru'): Row[] =>
  pairs.map(([c, r, base, baseR]) => [
    c,
    r,
    kind === 'ten'
      ? `${base} (${baseR}) + two ticks (dakuten) = a buzzier, voiced sound: ${r}.`
      : `${base} (${baseR}) + a little circle (maru) = pop your lips: ${r}.`,
  ]);

const hiraDakuten: Row[] = [
  ...dakuten([
    ['が', 'ga', 'か', 'ka'], ['ぎ', 'gi', 'き', 'ki'], ['ぐ', 'gu', 'く', 'ku'], ['げ', 'ge', 'け', 'ke'], ['ご', 'go', 'こ', 'ko'],
    ['ざ', 'za', 'さ', 'sa'], ['じ', 'ji', 'し', 'shi'], ['ず', 'zu', 'す', 'su'], ['ぜ', 'ze', 'せ', 'se'], ['ぞ', 'zo', 'そ', 'so'],
    ['だ', 'da', 'た', 'ta'], ['ぢ', 'ji', 'ち', 'chi'], ['づ', 'zu', 'つ', 'tsu'], ['で', 'de', 'て', 'te'], ['ど', 'do', 'と', 'to'],
    ['ば', 'ba', 'は', 'ha'], ['び', 'bi', 'ひ', 'hi'], ['ぶ', 'bu', 'ふ', 'fu'], ['べ', 'be', 'へ', 'he'], ['ぼ', 'bo', 'ほ', 'ho'],
  ], 'ten'),
  ...dakuten([
    ['ぱ', 'pa', 'は', 'ha'], ['ぴ', 'pi', 'ひ', 'hi'], ['ぷ', 'pu', 'ふ', 'fu'], ['ぺ', 'pe', 'へ', 'he'], ['ぽ', 'po', 'ほ', 'ho'],
  ], 'maru'),
];

const kataDakuten: Row[] = [
  ...dakuten([
    ['ガ', 'ga', 'カ', 'ka'], ['ギ', 'gi', 'キ', 'ki'], ['グ', 'gu', 'ク', 'ku'], ['ゲ', 'ge', 'ケ', 'ke'], ['ゴ', 'go', 'コ', 'ko'],
    ['ザ', 'za', 'サ', 'sa'], ['ジ', 'ji', 'シ', 'shi'], ['ズ', 'zu', 'ス', 'su'], ['ゼ', 'ze', 'セ', 'se'], ['ゾ', 'zo', 'ソ', 'so'],
    ['ダ', 'da', 'タ', 'ta'], ['ヂ', 'ji', 'チ', 'chi'], ['ヅ', 'zu', 'ツ', 'tsu'], ['デ', 'de', 'テ', 'te'], ['ド', 'do', 'ト', 'to'],
    ['バ', 'ba', 'ハ', 'ha'], ['ビ', 'bi', 'ヒ', 'hi'], ['ブ', 'bu', 'フ', 'fu'], ['ベ', 'be', 'ヘ', 'he'], ['ボ', 'bo', 'ホ', 'ho'],
  ], 'ten'),
  ...dakuten([
    ['パ', 'pa', 'ハ', 'ha'], ['ピ', 'pi', 'ヒ', 'hi'], ['プ', 'pu', 'フ', 'fu'], ['ペ', 'pe', 'ヘ', 'he'], ['ポ', 'po', 'ホ', 'ho'],
  ], 'maru'),
];

// ---------- Combos: i-row kana + small ya/yu/yo ----------
const comboBases: [string, string, string][] = [
  // hiragana base, katakana base, consonant(s) as romanised
  ['き', 'キ', 'ky'], ['し', 'シ', 'sh'], ['ち', 'チ', 'ch'], ['に', 'ニ', 'ny'], ['ひ', 'ヒ', 'hy'],
  ['み', 'ミ', 'my'], ['り', 'リ', 'ry'], ['ぎ', 'ギ', 'gy'], ['じ', 'ジ', 'j'], ['び', 'ビ', 'by'], ['ぴ', 'ピ', 'py'],
];
const smallH = [['ゃ', 'a'], ['ゅ', 'u'], ['ょ', 'o']];
const smallK = [['ャ', 'a'], ['ュ', 'u'], ['ョ', 'o']];

const combos = (script: 'hiragana' | 'katakana'): Row[] =>
  comboBases.flatMap(([h, k, c]) =>
    (script === 'hiragana' ? smallH : smallK).map(([s, v]): Row => {
      const base = script === 'hiragana' ? h : k;
      const r = c + v;
      return [base + s, r, `${base} + a SMALL ${s}: squeeze the two into one beat — "${r}", not "${c.replace('y', '')}i-y${v}".`];
    }),
  );

// ---------- Extras ----------
const hiraExtra: Row[] = [
  ['っ', '(small tsu)', 'A small っ is a silent one-beat pause that doubles the next consonant: きって = kitte (stamp).'],
];

const kataExtra: Row[] = [
  ['ッ', '(small tsu)', 'Small ッ: a one-beat pause that doubles the next consonant, as in ベッド (beddo, bed).'],
  ['ー', '(long)', 'The long bar stretches the vowel before it one more beat: コーヒー = kō-hī.'],
  ['ファ', 'fa', 'フ + small ァ: a soft "fa" for loanwords, as in ファン (fan).'],
  ['フィ', 'fi', 'フ + small ィ: "fi", as in フィルム (film).'],
  ['フェ', 'fe', 'フ + small ェ: "fe", as in カフェ (café).'],
  ['フォ', 'fo', 'フ + small ォ: "fo", as in フォーク (fork).'],
  ['ティ', 'ti', 'テ + small ィ: a true "ti", as in パーティー (party).'],
  ['ディ', 'di', 'デ + small ィ: a true "di", as in ディズニー (Disney).'],
  ['トゥ', 'tu', 'ト + small ゥ: "tu", as in タトゥー (tattoo).'],
  ['ドゥ', 'du', 'ド + small ゥ: "du", rare, for foreign names.'],
  ['デュ', 'dyu', 'デ + small ュ: "dyu", as in デュエット (duet).'],
  ['ウィ', 'wi', 'ウ + small ィ: "wi", as in ウィーク (week).'],
  ['ウェ', 'we', 'ウ + small ェ: "we", as in ウェブ (web).'],
  ['ウォ', 'wo', 'ウ + small ォ: "wo", as in ウォーキング (walking).'],
  ['ヴ', 'vu', 'ウ + dakuten: a "v" sound for foreign words; most people still say it like "bu".'],
  ['シェ', 'she', 'シ + small ェ: "she", as in シェフ (chef).'],
  ['ジェ', 'je', 'ジ + small ェ: "je", as in ジェット (jet).'],
  ['チェ', 'che', 'チ + small ェ: "che", as in チェック (check).'],
];

export const kana: KanaChar[] = [
  ...hiraBasic.flatMap(([g, rows]) => make('hiragana', g, rows)),
  ...make('hiragana', 'dakuten', hiraDakuten),
  ...make('hiragana', 'combo', combos('hiragana')),
  ...make('hiragana', 'extended', hiraExtra),
  ...kataBasic.flatMap(([g, rows]) => make('katakana', g, rows)),
  ...make('katakana', 'dakuten', kataDakuten),
  ...make('katakana', 'combo', combos('katakana')),
  ...make('katakana', 'extended', kataExtra),
];

/** Handy batches for units. */
export const kanaBatch = (script: KanaChar['script'], groups: string[]): string[] =>
  kana.filter((k) => k.script === script && groups.includes(k.group)).map((k) => k.char);

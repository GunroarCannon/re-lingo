import { BookOpen, Check, Footprints, Hash, Headphones, Languages, Layers, LibraryIcon, MessageCircle, Mic, Music, PenLine, ScrollText, Volume2, Zap } from '../components/Icon';
import { motion } from 'motion/react';
import { useMemo, useState } from 'react';
import type { Dialogue, LangId, ReadingPassage, Story } from '../content/types';
import { ChatPlayer } from '../components/Chat';
import { Mascot } from '../components/Mascot';
import { LearnCard, pickMode, QuizCard } from '../components/Quiz';
import { ReadingPlayer, StoryPlayer } from '../components/Story';
import { Bar, Btn, Card, Header, Pop, Ruby, Sheet, shuffle, SpeakBtn, Sprite, TText } from '../components/ui';
import { playClip } from '../lib/audio';
import { indexPack, itemKey, PACKS, type Item } from '../lib/packs';
import { sfx } from '../lib/sfx';
import { addCard, grade, Rating, strength } from '../lib/srs';
import { setState, useStore } from '../lib/store';
import { markDone, syncUnit } from '../lib/progress';
import { WritePad } from '../components/Write';
import { morae, PitchLine, pitchOf } from '../components/Pitch';
import { KanaReads, readableWords } from '../components/KanaReads';

export function PracticeHub({ lang, go }: { lang: LangId; go: (s: string) => void }) {
  const tiles =
    lang === 'ig'
      ? [
          ['audiolesson', Footprints, 'Audio lesson', 'Hands-free: hear English, say it in Igbo, hear the answer.'],
          ['listening', Headphones, 'Listening lab', 'Real native recordings: gist, words, then shadow.'],
          ['tones', Music, 'Tone lab', 'Hear how pitch changes meaning, with native recordings.'],
          ['numbers', Hash, 'Number ears', 'Hear a number, tap it. Real voice.'],
          ['chats', MessageCircle, 'Chats', 'Role-play everyday conversations.'],
          ['stories', BookOpen, 'Stories', 'Picture stories read aloud.'],
          ['readings', ScrollText, 'Reading', 'Short texts with questions.'],
          ['drill', Zap, 'Quick drill', 'Ten fast questions on what you know.'],
          ['library', LibraryIcon, 'Phrasebook', 'Every word, phrase and pattern.'],
          ['voicebank', Mic, 'Voice Bank', 'Record family or friends saying phrases.'],
        ]
      : [
          ['audiolesson', Footprints, 'Audio lesson', 'Hands-free: hear English, say it in Japanese, hear the answer.'],
          ['kana', Languages, 'Kana', 'Hiragana & katakana charts and drills.'],
          ['kanji', Layers, 'Kanji', 'N5–N4 kanji with memory hooks.'],
          ['pitch', Music, 'Pitch ear', 'Hear a word, pick its melody.'],
          ['writing', PenLine, 'Writing', 'Trace kana and kanji in stroke order.'],
          ['readings', BookOpen, 'Graded reading', 'From kana-only to no furigana.'],
          ['chats', MessageCircle, 'Chats', 'Role-play: konbini, ramen, train…'],
          ['stories', BookOpen, 'Stories', 'Picture stories read aloud.'],
          ['drill', Zap, 'Quick drill', 'Ten fast questions on what you know.'],
          ['library', LibraryIcon, 'Phrasebook', 'Every word, phrase and grammar point.'],
          ['voicebank', Mic, 'Voice Bank', 'Record a native friend saying phrases.'],
        ];
  return (
    <div className="screen">
      <Header title="Practice" />
      <div className="tile-grid">
        {(tiles as [string, typeof Mic, string, string][]).map(([id, Ic, t, d], i) => (
          <motion.div key={id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
            <Card className="tile" onClick={() => go(id)}>
              <span className="ic-tile">
                <Ic size={30} />
              </span>
              <b>{t}</b>
              <small>{d}</small>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

// ---------- Drill ----------

export function Drill({ lang, keys, title, onBack }: { lang: LangId; keys?: string[]; title?: string; onBack: () => void }) {
  const idx = indexPack(lang);
  const intro = useStore((s) => s.progress[lang].introduced);
  const [queue] = useState<Item[]>(() => {
    const pool = (keys ?? intro).map((k) => idx.items.get(k)).filter(Boolean) as Item[];
    return shuffle(pool).slice(0, 10);
  });
  const [n, setN] = useState(0);
  const [right, setRight] = useState(0);
  const [mode, setMode] = useState(() => (queue[0] ? pickMode(lang, queue[0], 0) : 'listen'));
  if (!queue.length)
    return (
      <div className="screen">
        <Header title={title ?? 'Quick drill'} onBack={onBack} />
        <div className="empty">
          <Mascot mood="think" size={90} />
          <p>Do a session first so there’s something to drill.</p>
        </div>
      </div>
    );
  return (
    <div className="screen">
      <Header title={title ?? 'Quick drill'} onBack={onBack} right={<span className="pill">{right} <Check size={14} /></span>} />
      {n >= queue.length ? (
        <div className="empty">
          <Mascot mood="cheer" size={110} />
          <h2>
            {right} / {queue.length}
          </h2>
          <Btn big onClick={onBack}>
            Done
          </Btn>
        </div>
      ) : (
        <>
          <Bar value={n / queue.length} />
          <Pop k={n}>
            <QuizCard
              lang={lang}
              item={queue[n]}
              mode={mode}
              practice
              onAnswer={(ok) => {
                if (ok) setRight(right + 1);
                const nn = n + 1;
                setN(nn);
                if (queue[nn]) setMode(pickMode(lang, queue[nn], nn));
              }}
            />
          </Pop>
        </>
      )}
    </div>
  );
}

// ---------- Kana ----------

export function KanaScreen({ onBack, onDrill }: { onBack: () => void; onDrill: (keys: string[], title: string) => void }) {
  const pack = PACKS.ja;
  const [script, setScript] = useState<'hiragana' | 'katakana'>('hiragana');
  const [sel, setSel] = useState<string | null>(null);
  useStore((s) => s.cards);
  const list = (pack.kana ?? []).filter((k) => k.script === script);
  const groups = [...new Set(list.map((k) => k.group))];
  const selItem = sel ? indexPack('ja').items.get(itemKey('ja', 'k', sel)) : undefined;
  const intro = useStore((s) => s.progress.ja.introduced);
  const readPool = useMemo(() => readableWords(intro), [intro]);
  const markKnown = (keys: string[], g: string) => {
    if (!confirm(`Mark the ${g} row as known? It will show up in reviews instead of lessons.`)) return;
    for (const k of keys) {
      addCard(k);
      grade(k, Rating.Easy);
    }
    setState((s) => {
      for (const k of keys) if (!s.progress.ja.introduced.includes(k)) s.progress.ja.introduced.push(k);
    });
    syncUnit('ja');
  };
  return (
    <div className="screen">
      <Header title="Kana" onBack={onBack} />
      <div className="seg">
        {(['hiragana', 'katakana'] as const).map((s) => (
          <button key={s} className={script === s ? 'on' : ''} onClick={() => setScript(s)}>
            {s === 'hiragana' ? 'ひらがな' : 'カタカナ'} {s}
          </button>
        ))}
      </div>
      <div className="row gap wrap">
        <Btn kind="gold" onClick={() => onDrill(list.filter((k) => ['vowels', 'k', 's', 't', 'n', 'h', 'm', 'y', 'r', 'w', 'n-final'].includes(k.group)).map((k) => itemKey('ja', 'k', k.char)), `Drill: basic ${script}`)}>
          <Zap size={16} /> Drill basic {script}
        </Btn>
        <Btn kind="soft" onClick={() => onDrill(list.map((k) => itemKey('ja', 'k', k.char)), `Drill: all ${script}`)}>
          Drill all
        </Btn>
      </div>
      {readPool.length > 0 && (
        <Card>
          <b>Words you can read now</b>
          <KanaReads key={intro.length} max={8} pool={readPool} />
        </Card>
      )}
      <div className="hint">Already read some rows? Mark them as known and the course skips ahead. They still come back in review, so anything shaky gets caught.</div>
      {groups.map((g) => (
        <div key={g} className="kana-group">
          <div className="row gap kana-group-head">
            <div className="kana-group-name grow">{g}</div>
            {list.some((k) => k.group === g && !intro.includes(itemKey('ja', 'k', k.char))) && (
              <button className="chip small" onClick={() => markKnown(list.filter((k) => k.group === g).map((k) => itemKey('ja', 'k', k.char)), g)}>
                <Check size={14} /> I know this row
              </button>
            )}
          </div>
          <div className="kana-grid">
            {list
              .filter((k) => k.group === g)
              .map((k) => {
                const st = strength(itemKey('ja', 'k', k.char));
                return (
                  <motion.button
                    key={k.char}
                    className="kana-cell"
                    style={{ ['--m' as string]: st }}
                    whileHover={{ scale: 1.12, rotate: -3 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setSel(k.char)}
                  >
                    <span className="lang-ja" lang="ja">{k.char}</span>
                    <small>{k.romaji}</small>
                  </motion.button>
                );
              })}
          </div>
        </div>
      ))}
      {selItem && (
        <Sheet onClose={() => setSel(null)}>
          <LearnCard lang="ja" item={selItem} onNext={() => setSel(null)} />
        </Sheet>
      )}
    </div>
  );
}

// ---------- Kanji ----------

export function KanjiScreen({ onBack, onDrill }: { onBack: () => void; onDrill: (keys: string[], title: string) => void }) {
  const pack = PACKS.ja;
  const [lvl, setLvl] = useState<'N5' | 'N4' | 'N3' | 'N2'>('N5');
  const [sel, setSel] = useState<string | null>(null);
  useStore((s) => s.cards);
  const list = (pack.kanji ?? []).filter((k) => k.jlpt === lvl);
  const levels = [...new Set((pack.kanji ?? []).map((k) => k.jlpt))];
  const selItem = sel ? indexPack('ja').items.get(itemKey('ja', 'j', sel)) : undefined;
  return (
    <div className="screen">
      <Header title="Kanji" onBack={onBack} />
      <div className="seg">
        {levels.map((l) => (
          <button key={l} className={lvl === l ? 'on' : ''} onClick={() => setLvl(l)}>
            JLPT {l}
          </button>
        ))}
      </div>
      <Btn kind="gold" onClick={() => onDrill(list.map((k) => itemKey('ja', 'j', k.char)), `Drill: ${lvl} kanji`)}>
        <Zap size={16} /> Drill {lvl} kanji
      </Btn>
      <div className="kanji-grid">
        {list.map((k) => (
          <motion.button key={k.char} className="kana-cell kanji" style={{ ['--m' as string]: strength(itemKey('ja', 'j', k.char)) }} whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => setSel(k.char)}>
            <span className="lang-ja" lang="ja">{k.char}</span>
            <small>{k.meanings[0]}</small>
          </motion.button>
        ))}
      </div>
      {selItem && (
        <Sheet onClose={() => setSel(null)}>
          <LearnCard lang="ja" item={selItem} onNext={() => setSel(null)} />
        </Sheet>
      )}
    </div>
  );
}

// ---------- Igbo tone lab ----------

const AKWA = [
  { key: 'tone-akwa-cloth-1', word: 'ákwà', emoji: '👕', m: 'cloth', tones: ['H', 'L'] },
  { key: 'tone-akwa-bed-1', word: 'àkwà', emoji: '🛏️', m: 'bed', tones: ['L', 'L'] },
  { key: 'tone-akwa-cry-1', word: 'ákwá', emoji: '😢', m: 'crying', tones: ['H', 'H'] },
];

function PitchDots({ tones }: { tones: string[] }) {
  return (
    <div className="pitch">
      {tones.map((t, i) => (
        <motion.span key={i} className={`pd ${t}`} initial={{ y: 0 }} animate={{ y: t === 'H' ? -14 : 8 }} transition={{ type: 'spring', delay: i * 0.12 }} />
      ))}
    </div>
  );
}

/** Hear an akwa word, pick its meaning. Uses all three takes of each word for a little speaker variety. */
export function AkwaGame({ rounds, onDone }: { rounds?: number; onDone?: (right: number) => void }) {
  const audio = PACKS.ig.audio;
  const takes: Record<string, [number, number][]> = {
    'tone-akwa-cloth-1': [
      [4.54, 5.34],
      [5.7, 6.56],
      [6.86, 7.64],
    ],
    'tone-akwa-bed-1': [
      [7.86, 8.79],
      [9.3, 10.11],
      [10.53, 11.27],
    ],
    'tone-akwa-cry-1': [
      [11.72, 12.74],
      [12.94, 13.93],
      [14.31, 15.1],
    ],
  };
  const pick = () => AKWA[Math.floor(Math.random() * AKWA.length)];
  const [target, setTarget] = useState(pick);
  const [take, setTake] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState({ r: 0, n: 0 });
  const play = (k = target.key, t = take) => {
    const c = audio[k];
    const seg = takes[k]?.[t];
    if (c) playClip(seg ? { ...c, start: seg[0], end: seg[1] } : c);
  };
  const done = rounds != null && score.n >= rounds;
  if (done)
    return (
      <div className="center-col">
        <Mascot mood={score.r === score.n ? 'cheer' : 'happy'} size={70} />
        <b>
          {score.r} / {score.n} tones heard right
        </b>
        <Btn big onClick={() => onDone?.(score.r)}>
          Continue →
        </Btn>
      </div>
    );
  return (
    <div className="center-col">
      <Btn big kind="gold" onClick={() => play()}>
        <Volume2 size={20} /> Play
      </Btn>
      <div className="akwa-row">
        {AKWA.map((a) => (
          <motion.button
            key={a.key}
            className={`akwa ${picked ? (a.key === target.key ? 'right' : picked === a.key ? 'wrong' : 'dim') : ''}`}
            whileTap={{ scale: 0.9 }}
            onClick={() => {
              if (picked) return;
              setPicked(a.key);
              const ok = a.key === target.key;
              setScore({ r: score.r + (ok ? 1 : 0), n: score.n + 1 });
              if (ok) sfx.good();
              else sfx.bad();
            }}
          >
            <Sprite emoji={a.emoji} size={48} />
            {picked && <b className="lang-ig" lang="ig">{a.word}</b>}
            <small>{a.m}</small>
          </motion.button>
        ))}
      </div>
      {picked && (
        <Btn
          onClick={() => {
            const t = pick();
            const tk = Math.floor(Math.random() * 3);
            setTarget(t);
            setTake(tk);
            setPicked(null);
            setTimeout(() => play(t.key, tk), 200);
          }}
        >
          Next sound →
        </Btn>
      )}
      <span className="pill">
        {score.r} / {score.n}
      </span>
    </div>
  );
}

export function ToneLab({ onBack }: { onBack: () => void }) {
  const audio = PACKS.ig.audio;
  const play = (k: string) => audio[k] && playClip(audio[k]);
  return (
    <div className="screen">
      <Header title="Tone lab" onBack={onBack} />
      <Card>
        <b>Why tones matter</b>
        <p className="hint">
          Igbo has high (´) and low (`) tones. The same letters, a-k-w-a, become different words just by pitch. Everyday writing leaves the marks out, so your ear has to do the work.
        </p>
        <div className="akwa-row">
          {AKWA.map((a) => (
            <motion.button key={a.key} className="akwa" whileHover={{ y: -4 }} whileTap={{ scale: 0.92 }} onClick={() => play(a.key)}>
              <Sprite emoji={a.emoji} size={56} />
              <b className="lang-ig" lang="ig">{a.word}</b>
              <PitchDots tones={a.tones} />
              <small>
                {a.m} <Volume2 size={12} />
              </small>
            </motion.button>
          ))}
          <div className="akwa disabled">
            <Sprite emoji="🥚" size={56} />
            <b className="lang-ig" lang="ig">àkwá</b>
            <PitchDots tones={['L', 'H']} />
            <small>egg (no recording yet)</small>
          </div>
        </div>
      </Card>

      <Card>
        <b>Ear game: which akwa?</b>
        <AkwaGame />
      </Card>

      <Card>
        <b>Same sentence, with and without tune</b>
        <p className="hint">“She eats kola nut in the morning.” First read with natural tones, then read flat. Hear how the flat one sounds wrong to a native ear.</p>
        <TText lang="ig" text="Ọ nà-èrì ọ̀jị̀ n'ụ̀tụ̀tụ̀." meaning="She/he eats kola nut in the morning." />
        <div className="row gap">
          <Btn kind="good" onClick={() => play('kola-morning')}>
            <Volume2 size={16} /> With tones
          </Btn>
          <Btn kind="soft" onClick={() => play('kola-morning-flat')}>
            <Volume2 size={16} /> Flat
          </Btn>
        </div>
      </Card>

      <Card>
        <b>oke · òkè · ọkè</b>
        <p className="hint">Three words that differ by tone and by the vowel o vs ọ. Listen for the open ọ in the last one: jaw a little lower, sound a little “wider”.</p>
        <div className="row gap wrap">
          <Btn kind="soft" onClick={() => play('tone-oke-1')}>
            <Volume2 size={16} /> oke
          </Btn>
          <Btn kind="soft" onClick={() => play('tone-oke-2')}>
            <Volume2 size={16} /> òkè
          </Btn>
          <Btn kind="soft" onClick={() => play('tone-oke-3')}>
            <Volume2 size={16} /> ọkè
          </Btn>
        </div>
      </Card>
      <div className="credit">Recordings: Chizoba Obasi, CC BY 4.0.</div>
    </div>
  );
}

export function NumberEars({ onBack }: { onBack: () => void }) {
  const audio = PACKS.ig.audio;
  const nums = useMemo(() => Array.from({ length: 10 }, (_, i) => i + 1), []);
  const words = ['otu', 'abụọ', 'atọ', 'anọ', 'ise', 'isii', 'asaa', 'asatọ', 'itoolu', 'iri'];
  const [t, setT] = useState(() => 1 + Math.floor(Math.random() * 10));
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState({ r: 0, n: 0 });
  const play = (n: number) => playClip(audio['num-' + n]);
  return (
    <div className="screen">
      <Header title="Number ears" onBack={onBack} right={<span className="pill">{score.r}/{score.n}</span>} />
      <div className="center-col">
        <Mascot mood={picked == null ? 'think' : picked === t ? 'cheer' : 'sad'} size={90} />
        <Btn big kind="gold" onClick={() => play(t)}>
          <Volume2 size={20} /> Play number
        </Btn>
        <div className="num-grid">
          {nums.map((n) => (
            <motion.button
              key={n}
              className={`num ${picked != null ? (n === t ? 'right' : picked === n ? 'wrong' : 'dim') : ''}`}
              whileTap={{ scale: 0.85 }}
              onClick={() => {
                if (picked != null) return;
                setPicked(n);
                setScore({ r: score.r + (n === t ? 1 : 0), n: score.n + 1 });
                if (n === t) sfx.good();
                else sfx.bad();
              }}
            >
              <b>{n}</b>
              {picked != null && <small className="lang-ig" lang="ig">{words[n - 1]}</small>}
            </motion.button>
          ))}
        </div>
        {picked != null && (
          <Btn
            big
            onClick={() => {
              const n = 1 + Math.floor(Math.random() * 10);
              setT(n);
              setPicked(null);
              setTimeout(() => play(n), 200);
            }}
          >
            Next →
          </Btn>
        )}
        <Btn kind="soft" onClick={() => playClip(audio['num-all'])}>
          Hear 1 to 10
        </Btn>
      </div>
      <div className="credit">Recordings: Chizoba Obasi, CC BY 4.0.</div>
    </div>
  );
}

// ---------- Lists ----------

function levelOk(lang: LangId, level: number, unitLevel: number) {
  void lang;
  return level <= unitLevel + 1;
}

export function ChatsList({ lang, onBack }: { lang: LangId; onBack: () => void }) {
  const pack = PACKS[lang];
  const prog = useStore((s) => s.progress[lang]);
  const unitLevel = pack.units[prog.unit]?.level ?? 1;
  const [open, setOpen] = useState<Dialogue | null>(null);
  if (open)
    return (
      <div className="screen">
        <Header title="Chat" onBack={() => setOpen(null)} />
        <ChatPlayer
          lang={lang}
          dialogue={open}
          onDone={() => {
            setState((s) => {
              if (!s.progress[lang].doneDialogues.includes(open.id)) s.progress[lang].doneDialogues.push(open.id);
            });
            markDone(open.id);
            syncUnit(lang);
            setOpen(null);
          }}
        />
      </div>
    );
  return (
    <div className="screen">
      <Header title="Chats" onBack={onBack} />
      <div className="stack">
        {pack.dialogues.map((d) => (
          <Card key={d.id} className={`list-row ${levelOk(lang, d.level, unitLevel) ? '' : 'locked'}`} onClick={() => setOpen(d)}>
            <Sprite emoji={d.scene} size={46} />
            <div className="grow">
              <b><Ruby lang={lang} text={d.title} /></b>
              <div className="hint"><Ruby lang={lang} text={d.intro} /></div>
            </div>
            <span className="pill">{prog.doneDialogues.includes(d.id) ? <Check size={14} /> : `L${d.level}`}</span>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function StoriesList({ lang, onBack }: { lang: LangId; onBack: () => void }) {
  const pack = PACKS[lang];
  const prog = useStore((s) => s.progress[lang]);
  const [open, setOpen] = useState<Story | null>(null);
  if (open)
    return (
      <div className="screen">
        <Header title="Story" onBack={() => setOpen(null)} />
        <StoryPlayer
          lang={lang}
          story={open}
          onDone={() => {
            setState((s) => {
              if (!s.progress[lang].doneStories.includes(open.id)) s.progress[lang].doneStories.push(open.id);
            });
            markDone(open.id);
            syncUnit(lang);
            setOpen(null);
          }}
        />
      </div>
    );
  return (
    <div className="screen">
      <Header title="Stories" onBack={onBack} />
      <div className="story-grid">
        {pack.stories.map((s, i) => (
          <motion.div key={s.id} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}>
            <Card className={`story-card bg-${s.pages[0]?.bg ?? 'day'}`} onClick={() => setOpen(s)}>
              <Sprite emoji={s.cover} size={70} bounce />
              <b className={`lang-${lang}`} lang={lang}>
                <Ruby lang={lang} text={s.title} />
              </b>
              <small>{s.titleEn}</small>
              <span className="pill">{prog.doneStories.includes(s.id) ? <><Check size={14} /> read</> : `Level ${s.level}`}</span>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export function ReadingsList({ lang, onBack }: { lang: LangId; onBack: () => void }) {
  const pack = PACKS[lang];
  const prog = useStore((s) => s.progress[lang]);
  const [open, setOpen] = useState<ReadingPassage | null>(null);
  if (open)
    return (
      <div className="screen">
        <Header title="Reading" onBack={() => setOpen(null)} />
        <ReadingPlayer
          lang={lang}
          reading={open}
          onDone={() => {
            setState((s) => {
              if (!s.progress[lang].doneReadings.includes(open.id)) s.progress[lang].doneReadings.push(open.id);
            });
            markDone(open.id);
            syncUnit(lang);
            setOpen(null);
          }}
        />
      </div>
    );
  const levels = [...new Set(pack.readings.map((r) => r.level))].sort();
  return (
    <div className="screen">
      <Header title="Reading" onBack={onBack} />
      {lang === 'ja' && <div className="hint">Level 1 is kana only. Each level adds kanji; level 5 has no furigana at all.</div>}
      {levels.map((l) => (
        <div key={l}>
          <h3>Level {l}</h3>
          <div className="stack">
            {pack.readings
              .filter((r) => r.level === l)
              .map((r) => (
                <Card key={r.id} className="list-row" onClick={() => setOpen(r)}>
                  <span className="ic-tile small">
                    <ScrollText size={20} />
                  </span>
                  <div className="grow">
                    <b className={`lang-${lang}`} lang={lang}>
                      <Ruby lang={lang} text={r.title} />
                    </b>
                  </div>
                  <span className="pill">{prog.doneReadings.includes(r.id) ? <Check size={14} /> : `L${r.level}`}</span>
                </Card>
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function Library({ lang, onBack }: { lang: LangId; onBack: () => void }) {
  const pack = PACKS[lang];
  const [tab, setTab] = useState<'w' | 'p' | 'g'>('w');
  const [q, setQ] = useState('');
  const ql = q.toLowerCase();
  const words = pack.words.filter((w) => !q || w.term.toLowerCase().includes(ql) || w.meaning.toLowerCase().includes(ql) || (w.romaji ?? '').includes(ql));
  const phrases = pack.phrases.filter((p) => !q || p.text.toLowerCase().includes(ql) || p.meaning.toLowerCase().includes(ql) || (p.romaji ?? '').includes(ql));
  const grammar = pack.grammar.filter((g) => !q || g.title.toLowerCase().includes(ql) || g.explanation.toLowerCase().includes(ql));
  return (
    <div className="screen">
      <Header title="Phrasebook" onBack={onBack} />
      <input className="input" placeholder="Search in English or the language…" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="seg">
        <button className={tab === 'w' ? 'on' : ''} onClick={() => setTab('w')}>
          Words {words.length}
        </button>
        <button className={tab === 'p' ? 'on' : ''} onClick={() => setTab('p')}>
          Phrases {phrases.length}
        </button>
        <button className={tab === 'g' ? 'on' : ''} onClick={() => setTab('g')}>
          Patterns {grammar.length}
        </button>
      </div>
      <div className="stack">
        {tab === 'w' &&
          words.slice(0, 200).map((w) => (
            <div key={w.id} className="lib-row">
              <Sprite emoji={w.emoji} size={36} />
              <div className="grow">
                <TText lang={lang} text={w.term} romaji={w.romaji} meaning={w.meaning} size="sm" forceMeaning />
                {lang === 'ja' && pitchOf(w.id) !== undefined && (w.reading || /^[\u3040-\u30ffー]+$/.test(w.term)) && <PitchLine reading={w.reading ?? w.term} accent={pitchOf(w.id)!} />}
                {w.note && <small className="hint">{w.note}</small>}
              </div>
              <SpeakBtn opts={{ lang, text: w.term, speech: w.reading && /[ぁ-ん]/.test(w.reading) ? w.reading : undefined, audio: w.audio, bankKey: itemKey(lang, 'w', w.id) }} size="sm" slowToo={false} />
            </div>
          ))}
        {tab === 'p' &&
          phrases.slice(0, 200).map((p) => (
            <div key={p.id} className="lib-row">
              <div className="grow">
                <TText lang={lang} text={p.text} romaji={p.romaji} meaning={p.meaning} literal={p.literal} size="sm" forceMeaning />
              </div>
              <SpeakBtn opts={{ lang, text: p.text, speech: p.reading, audio: p.audio, bankKey: itemKey(lang, 'p', p.id) }} size="sm" slowToo={false} />
            </div>
          ))}
        {tab === 'g' &&
          grammar.map((g) => (
            <Card key={g.id}>
              <b><Ruby lang={lang} text={g.title} /></b>
              <div className={`pattern lang-${lang}`} lang={lang}><Ruby lang={lang} text={g.pattern} /></div>
              <p className="hint"><Ruby lang={lang} text={g.explanation} /></p>
              {g.examples.map((e, i) => (
                <div key={i} className="example-row">
                  <TText lang={lang} text={e.text} romaji={e.romaji} meaning={e.meaning} size="sm" forceMeaning />
                  <SpeakBtn opts={{ lang, text: e.text, speech: e.reading }} size="sm" slowToo={false} />
                </div>
              ))}
            </Card>
          ))}
      </div>
    </div>
  );
}

// ---------- Writing ----------

/** Trace kana or kanji stroke by stroke, one after another. Stroke data: KanjiVG. */
export function WriteDrill({ onBack }: { onBack: () => void }) {
  const pack = PACKS.ja;
  const intro = useStore((s) => s.progress.ja.introduced);
  const [set, setSet] = useState<'hiragana' | 'katakana' | 'kanji' | null>(null);
  const [queue, setQueue] = useState<{ char: string; label: string; say: string }[]>([]);
  const [n, setN] = useState(0);
  const [clean, setClean] = useState(0);
  const pick = (which: 'hiragana' | 'katakana' | 'kanji') => {
    const known = new Set(intro);
    let pool: { char: string; label: string; say: string }[];
    if (which === 'kanji') {
      const all = pack.kanji ?? [];
      const mine = all.filter((k) => known.has(itemKey('ja', 'j', k.char)));
      pool = (mine.length >= 5 ? mine : all.slice(0, 20)).map((k) => ({ char: k.char, label: k.meanings.slice(0, 2).join(', '), say: k.kun[0]?.replace(/[.-]/g, '') || k.on[0] || k.char }));
    } else {
      const all = (pack.kana ?? []).filter((k) => k.script === which && [...k.char].length === 1);
      const mine = all.filter((k) => known.has(itemKey('ja', 'k', k.char)));
      pool = (mine.length >= 5 ? mine : all.slice(0, 15)).map((k) => ({ char: k.char, label: `“${k.romaji}”`, say: k.char }));
    }
    setQueue(shuffle(pool).slice(0, 8));
    setN(0);
    setClean(0);
    setSet(which);
  };
  if (!set)
    return (
      <div className="screen">
        <Header title="Writing" onBack={onBack} />
        <div className="hint">Trace each character with your finger or mouse, in stroke order. Writing it by hand helps the shape stick. Your own learned characters come first.</div>
        <div className="stack">
          {(
            [
              ['hiragana', 'Hiragana', 'あ い う'],
              ['katakana', 'Katakana', 'ア イ ウ'],
              ['kanji', 'Kanji', '日 人 山'],
            ] as const
          ).map(([id, t, ex]) => (
            <Card key={id} className="list-row" onClick={() => pick(id)}>
              <span className="ic-tile">
                <PenLine size={24} />
              </span>
              <div className="grow">
                <b>{t}</b>
                <div className="hint lang-ja" lang="ja">{ex}</div>
              </div>
            </Card>
          ))}
        </div>
        <div className="credit">Stroke order: KanjiVG by Ulrich Apel, CC BY-SA 3.0.</div>
      </div>
    );
  const cur = queue[n];
  if (!cur)
    return (
      <div className="screen">
        <Header title="Writing" onBack={onBack} />
        <div className="empty">
          <Mascot mood="cheer" size={100} />
          <h2>
            {clean} of {queue.length} clean on the first go
          </h2>
          <div className="row gap center">
            <Btn kind="soft" onClick={() => setSet(null)}>
              Pick another set
            </Btn>
            <Btn onClick={() => pick(set)}>Write more</Btn>
          </div>
        </div>
      </div>
    );
  return (
    <div className="screen">
      <Header title="Writing" onBack={() => setSet(null)} right={<span className="pill">{n + 1} / {queue.length}</span>} />
      <Bar value={n / queue.length} />
      <Pop k={cur.char + n}>
        <div className="center-col">
          <div className="row gap center">
            <b className="q-meaning">{cur.label}</b>
            <SpeakBtn opts={{ lang: 'ja', text: cur.say }} />
          </div>
          <WritePad
            key={cur.char + n}
            char={cur.char}
            onDone={(ok) => {
              if (ok) setClean((c) => c + 1);
              setState((s) => {
                s.xp += ok ? 5 : 2;
              });
              setTimeout(() => setN((x) => x + 1), 900);
            }}
          />
          <Btn kind="ghost" onClick={() => setN(n + 1)}>
            Skip
          </Btn>
        </div>
      </Pop>
    </div>
  );
}

// ---------- Japanese pitch ear ----------

const pitchKind = (a: number, n: number) => (a === 0 ? 0 : a === 1 ? 1 : a === n ? 3 : 2);

/** Hear a word and pick its pitch shape. Pitch data: Kanjium (CC BY-SA 4.0). The voice is your device's. */
export function PitchGame({ onBack }: { onBack: () => void }) {
  const intro = useStore((s) => s.progress.ja.introduced);
  const [queue] = useState(() => {
    // One-mora words can't show their melody without a particle, so they're left out.
    const all = PACKS.ja.words.filter((w) => pitchOf(w.id) !== undefined && (w.reading || /^[\u3040-\u30ffー]+$/.test(w.term)) && morae(w.reading ?? w.term).length >= 2);
    const mine = all.filter((w) => intro.includes(itemKey('ja', 'w', w.id)));
    const easy = all.filter((w) => w.level <= 4);
    return shuffle(mine.length >= 8 ? mine : easy.length >= 8 ? easy : all).slice(0, 8);
  });
  const [n, setN] = useState(0);
  const [right, setRight] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const w = queue[n];
  const reading = w ? (w.reading ?? w.term) : '';
  const ms = morae(reading).length;
  const accent = w ? pitchOf(w.id)! : 0;
  // Options: the right shape plus others this word could have, one per shape type.
  const opts = useMemo(() => {
    if (!w) return [];
    const cands = Array.from({ length: ms + 1 }, (_, a) => a);
    const byKind = new Map<number, number>();
    for (const a of shuffle(cands)) if (!byKind.has(pitchKind(a, ms))) byKind.set(pitchKind(a, ms), a);
    byKind.set(pitchKind(accent, ms), accent);
    // Flat and drops-after-the-word only differ on the particle after the word. We play the word with が,
    // but never offer both shapes together, so every question has one answer you can hear.
    const clash = (a: number) => (accent === 0 && a === ms) || (accent === ms && a === 0);
    const vals = [...byKind.values()].filter((a) => a !== accent && !clash(a));
    const noPair = vals.includes(0) && vals.includes(ms) ? vals.filter((a) => a !== ms) : vals;
    const others = shuffle(noPair).slice(0, 2);
    return shuffle([accent, ...others]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);
  const options = opts;
  if (!w)
    return (
      <div className="screen">
        <Header title="Pitch ear" onBack={onBack} />
        <div className="empty">
          <Mascot mood="cheer" size={100} />
          <h2>
            {right} of {queue.length} right
          </h2>
          <p className="hint">Pitch is the melody of a word. Copying it makes you sound natural, and a few words change meaning with it.</p>
          <Btn onClick={onBack}>Done</Btn>
        </div>
      </div>
    );
  return (
    <div className="screen">
      <Header title="Pitch ear" onBack={onBack} right={<span className="pill">{n + 1} / {queue.length}</span>} />
      <Bar value={n / queue.length} />
      <Pop k={w.id}>
        <div className="center-col">
          <div className="q-instr">Listen. Which melody does this word have?</div>
          <SpeakBtn opts={{ lang: 'ja', text: w.term, speech: w.term.replace(/\[[^\]]*\]/g, '') + 'が' }} auto size="lg" />
          <small className="hint">You hear the word with が after it, so the melody's last step shows.</small>
          <div className="q-meaning">{w.meaning}</div>
          <div className="opts">
            {options.map((a) => (
              <button
                key={a}
                className={`opt pitch-opt ${picked === null ? '' : a === accent ? 'right' : picked === a ? 'wrong' : 'dim'}`}
                onClick={() => {
                  if (picked !== null) return;
                  setPicked(a);
                  if (a === accent) {
                    sfx.good();
                    setRight(right + 1);
                  } else sfx.bad();
                }}
              >
                <PitchLine reading={reading} accent={a} />
              </button>
            ))}
          </div>
          {picked !== null && (
            <Btn big onClick={() => (setPicked(null), setN(n + 1))}>
              Next →
            </Btn>
          )}
          <div className="credit">Pitch data: Kanjium, CC BY-SA 4.0. The voice is your device’s, so it can be off now and then.</div>
        </div>
      </Pop>
    </div>
  );
}

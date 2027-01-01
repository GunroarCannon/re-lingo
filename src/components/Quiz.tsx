import { motion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import type { LangId } from '../content/types';
import { indexPack, itemAudio, itemEmoji, itemMeaning, itemSpeech, itemText, stripRuby, type Item } from '../lib/packs';
import type { SayOpts } from '../lib/audio';
import { say, soundSource } from '../lib/audio';
import { focus } from '../lib/focus';
import { sfx } from '../lib/sfx';
import { grade as gradeSrs, gradePractice, Rating } from '../lib/srs';
import { getState, useSettings } from '../lib/store';
import { Btn, RecordCompare, Ruby, shuffle, SpeakBtn, Sprite, TText } from './ui';
import { Lightbulb, Mic, PenLine } from './Icon';
import { PitchLine, pitchOf } from './Pitch';
import { WritePad } from './Write';
import { Mascot } from './Mascot';

export type QuizMode = 'listen' | 'read' | 'recall' | 'speak' | 'kana' | 'kanaSound' | 'kanjiMeaning' | 'kanjiReading';

export const sayOpts = (lang: LangId, it: Item): SayOpts => ({
  lang,
  text: itemText(it),
  speech: itemSpeech(it),
  audio: itemAudio(it),
  bankKey: it.key,
});

export function romajiOf(it: Item): string | undefined {
  if (it.kind === 'w' || it.kind === 'p') return it.data.romaji;
  if (it.kind === 'k') return it.data.romaji;
  return undefined;
}

/** Pick a sensible quiz mode for an item. Speaking is the most common mode. */
export function pickMode(lang: LangId, it: Item, stage: number): QuizMode {
  const src = soundSource(sayOpts(lang, it));
  const audible = src !== 'none';
  const real = src === 'native' || src === 'bank';
  const f = focus(lang);
  // っ, ッ and ー have no sound of their own, so they are never asked by sound.
  if (it.kind === 'k') return audible && !/[っッー]/.test(it.data.char) && Math.random() < 0.5 ? 'kanaSound' : 'kana';
  if (it.kind === 'j') return f.kanji || stage % 2 ? 'kanjiReading' : 'kanjiMeaning';
  // weights: [listen, speak, recall, read]
  let w: number[];
  if (!audible) w = [0, 0.45, 0.3, 0.25];
  // Igbo is for the ear: real recordings get mostly listening. The robot voice has no tones, so it is rarely a listening test.
  else if (lang === 'ig') w = real ? [0.5, 0.3, 0.12, 0.08] : [0.05, 0.45, 0.3, 0.2];
  // Japanese is for reading and speaking.
  else w = [0.2, 0.3, 0.2, 0.3];
  if (f.listen && audible) w[0] += 0.2;
  if (f.speak) w[1] += 0.25;
  if (f.reading) w[3] += 0.15;
  const total = w.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  const modes: QuizMode[] = ['listen', 'speak', 'recall', 'read'];
  for (let i = 0; i < 4; i++) {
    if ((r -= w[i]) <= 0) return modes[i];
  }
  return 'speak';
}

const toks = (s: string) =>
  new Set(
    s
      .toLowerCase()
      .split(/\s*[/,;()]\s*/)
      .map((t) => t.replace(/[.!?'"“”]/g, '').trim())
      .filter((t) => t.length > 1),
  );

interface Opt {
  label: string;
  sub?: string;
  emoji?: string;
  correct: boolean;
  item?: Item;
}

const soundKey = (it: Item) =>
  itemSpeech(it)
    .replace(/[〜~ー\s。、.,!?！？]/g, '')
    .replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .toLowerCase();

/** The example word a kanji-reading question uses: chosen once per question, so it never changes mid-question. */
function kanjiExample(item: Item) {
  if (item.kind !== 'j' || !item.data.examples.length) return undefined;
  return item.data.examples[(getState().cards[item.key]?.seen ?? 0) % item.data.examples.length];
}

function distractors(lang: LangId, it: Item, n: number): Item[] {
  const idx = indexPack(lang);
  const mine = toks(itemMeaning(it));
  // Leave out options that would also be right (same spelling, or a shared meaning like "thank you").
  const pool = [...idx.items.values()].filter(
    (o) =>
      o.kind === it.kind &&
      o.key !== it.key &&
      stripRuby(itemText(o)) !== stripRuby(itemText(it)) &&
      itemMeaning(o) !== itemMeaning(it) &&
      // same sound (さん "Mr" and さん "three") would make a listening question ambiguous
      soundKey(o) !== soundKey(it) &&
      ![...toks(itemMeaning(o))].some((t) => mine.has(t)),
  );
  // Prefer items the learner has seen and items with a shared tag.
  const seen = getState().cards;
  const tags = it.kind === 'w' || it.kind === 'p' ? it.data.tags : [];
  const scored = pool.map((o) => {
    let s = Math.random();
    if (seen[o.key]) s += 1;
    if ((o.kind === 'w' || o.kind === 'p') && o.data.tags.some((t) => tags.includes(t))) s += 0.6;
    if (o.kind === 'k' && it.kind === 'k' && o.data.script === it.data.script) s += 1.5;
    return { o, s };
  });
  return scored
    .sort((a, b) => b.s - a.s)
    .slice(0, n)
    .map((x) => x.o);
}

export function QuizCard({ lang, item, mode, onAnswer, practice }: { lang: LangId; item: Item; mode: QuizMode; onAnswer: (correct: boolean) => void; practice?: boolean }) {
  const grade = practice ? gradePractice : gradeSrs;
  const st = useSettings();
  const [picked, setPicked] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const ex = useMemo(() => (mode === 'kanjiReading' ? kanjiExample(item) : undefined), [item.key, mode]); // eslint-disable-line react-hooks/exhaustive-deps
  const opts = useMemo<Opt[]>(() => {
    if (mode === 'kanjiReading' && ex) {
      // Readings of other kanji's example words, never the same reading as the answer and never twice.
      const seenLabels = new Set([ex.reading]);
      const wrong: Opt[] = [];
      for (const d of distractors(lang, item, 12)) {
        if (d.kind !== 'j') continue;
        for (const e of shuffle(d.data.examples)) {
          if (!seenLabels.has(e.reading) && e.word !== ex.word) {
            seenLabels.add(e.reading);
            wrong.push({ label: e.reading, correct: false, item: d });
            break;
          }
        }
        if (wrong.length >= 3) break;
      }
      return shuffle([{ label: ex.reading, correct: true, item }, ...wrong]);
    }
    const ds = distractors(lang, item, 3);
    const build = (o: Item, correct: boolean): Opt => {
      switch (mode) {
        case 'listen':
        case 'read':
          return { label: itemMeaning(o), emoji: itemEmoji(o), correct, item: o };
        case 'recall':
          // No romaji on recall options: reading the kana is the point.
          return { label: itemText(o), correct, item: o };
        case 'kana':
          return { label: o.kind === 'k' ? o.data.romaji : '', correct, item: o };
        case 'kanaSound':
          return { label: o.kind === 'k' ? o.data.char : '', correct, item: o };
        case 'kanjiMeaning':
          return { label: itemMeaning(o), correct, item: o };
        default:
          return { label: itemMeaning(o), correct, item: o };
      }
    };
    return shuffle([build(item, true), ...ds.map((d) => build(d, false))]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item.key, mode]);

  const so = mode === 'kanjiReading' && ex ? { lang, text: ex.word, speech: ex.reading } : sayOpts(lang, item);
  const answered = picked !== null || revealed;

  const choose = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    const ok = opts[i].correct;
    if (ok) sfx.good();
    else sfx.bad();
    grade(item.key, ok ? Rating.Good : Rating.Again);
    if (mode !== 'listen' && mode !== 'kanaSound') say(so);
  };

  useEffect(() => {
    setPicked(null);
    setRevealed(false);
  }, [item.key, mode]);

  const prompt = (() => {
    switch (mode) {
      case 'listen':
        return (
          <div className="q-prompt">
            <div className="q-instr">{st.hintMode === 'target' ? (lang === 'ig' ? 'Gee ntị' : '聞いて') : 'Listen. What does it mean?'}</div>
            <SpeakBtn opts={so} auto size="lg" />
            {answered && <TText lang={lang} text={itemText(item)} romaji={romajiOf(item)} center />}
            {answered && lang === 'ig' && item.kind === 'w' && item.data.reading && <div className="tone-reading">tones: {item.data.reading}</div>}
          </div>
        );
      case 'read':
        return (
          <div className="q-prompt">
            <div className="q-instr">{st.hintMode === 'target' ? (lang === 'ig' ? 'Gụọ' : '読んで') : 'Read it. What does it mean?'}</div>
            <TText lang={lang} text={itemText(item)} romaji={answered ? romajiOf(item) : undefined} size="lg" center />
            {answered && <SpeakBtn opts={so} size="sm" />}
          </div>
        );
      case 'recall':
      case 'speak':
        return (
          <div className="q-prompt">
            <div className="q-instr">{mode === 'speak' ? 'Say it out loud first, then check.' : 'How do you say this?'}</div>
            <Sprite emoji={itemEmoji(item)} size={84} bounce />
            <div className="q-meaning">{itemMeaning(item)}</div>
          </div>
        );
      case 'kana':
        return (
          <div className="q-prompt">
            <div className="q-instr">Which sound?</div>
            <div className="kana-big">{itemText(item)}</div>
          </div>
        );
      case 'kanaSound':
        return (
          <div className="q-prompt">
            <div className="q-instr">Which kana did you hear?</div>
            <SpeakBtn opts={so} auto size="lg" slowToo={false} />
          </div>
        );
      case 'kanjiMeaning':
        return (
          <div className="q-prompt">
            <div className="q-instr">What does this kanji mean?</div>
            <div className="kana-big">{itemText(item)}</div>
          </div>
        );
      case 'kanjiReading': {
        return (
          <div className="q-prompt">
            <div className="q-instr">How is this word read?</div>
            <div className="kana-big small">{ex?.word ?? itemText(item)}</div>
            <div className="q-meaning">{ex?.meaning}</div>
          </div>
        );
      }
    }
  })();

  if (mode === 'speak') {
    return (
      <div className="quiz">
        {prompt}
        {!revealed ? (
          <Btn big onClick={() => (setRevealed(true), say(so))}>
            Show answer
          </Btn>
        ) : (
          <>
            <TText lang={lang} text={itemText(item)} romaji={romajiOf(item)} size="lg" center forceMeaning />
            <SpeakBtn opts={so} />
            <RecordCompare model={so} compact />
            <div className="q-instr">How close were you?</div>
            <div className="grade-row">
              <Btn kind="bad" onClick={() => (grade(item.key, Rating.Again), onAnswer(false))}>
                Forgot
              </Btn>
              <Btn kind="soft" onClick={() => (grade(item.key, Rating.Hard), onAnswer(true))}>
                Hard
              </Btn>
              <Btn kind="good" onClick={() => (grade(item.key, Rating.Good), sfx.good(), onAnswer(true))}>
                Good
              </Btn>
              <Btn kind="gold" onClick={() => (grade(item.key, Rating.Easy), sfx.good(), onAnswer(true))}>
                Easy
              </Btn>
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="quiz">
      {prompt}
      <div className={`opts ${mode === 'kana' || mode === 'kanaSound' ? 'opts-grid' : ''}`}>
        {opts.map((o, i) => {
          const state = picked === null ? '' : o.correct ? 'right' : picked === i ? 'wrong' : 'dim';
          return (
            <motion.button
              key={i}
              className={`opt ${state} ${mode === 'kanaSound' ? 'opt-kana' : ''}`}
              initial={{ opacity: 0, y: 16 }}
              animate={state === 'wrong' ? { x: [0, -10, 10, -6, 6, 0], opacity: 1, y: 0 } : state === 'right' ? { scale: [1, 1.08, 1], opacity: 1, y: 0 } : { opacity: 1, y: 0 }}
              transition={{ delay: picked === null ? i * 0.05 : 0 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => choose(i)}
            >
              {o.emoji && mode !== 'recall' && <Sprite emoji={o.emoji} size={34} />}
              <span className={`opt-label ${mode === 'recall' || mode === 'kanaSound' || mode === 'kanjiReading' ? `lang-${lang}` : ''}`}>
                {mode === 'recall' ? <Ruby lang={lang} text={o.label} /> : o.label}
                {o.sub && <small>{o.sub}</small>}
              </span>
            </motion.button>
          );
        })}
      </div>
      {picked !== null && (
        <motion.div className="q-after" aria-live="polite" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          {!opts[picked].correct && (
            <div className="q-fix">
              <Mascot mood="think" size={48} />
              <div>
                <TText lang={lang} text={itemText(item)} romaji={romajiOf(item)} meaning={itemMeaning(item)} forceMeaning />
                {item.kind === 'k' && <div className="hint"><Ruby lang={lang} text={item.data.mnemonic} /></div>}
                {item.kind === 'j' && <div className="hint"><Ruby lang={lang} text={item.data.mnemonic} /></div>}
              </div>
            </div>
          )}
          {(item.kind === 'w' || item.kind === 'p') && (
            <div className="say-back">
              <div className="q-instr"><Mic size={18} /> Say it back</div>
              <RecordCompare model={so} compact />
            </div>
          )}
          <Btn big kind={opts[picked].correct ? 'good' : 'primary'} onClick={() => onAnswer(opts[picked].correct)}>
            Continue →
          </Btn>
        </motion.div>
      )}
    </div>
  );
}

/** Introduce a new item: picture, sound, note, say it twice. */
export function LearnCard({ lang, item, onNext }: { lang: LangId; item: Item; onNext: () => void }) {
  const so = sayOpts(lang, item);
  const [writing, setWriting] = useState(false);
  useEffect(() => setWriting(false), [item.key]);
  const char = item.kind === 'k' || item.kind === 'j' ? item.data.char : '';
  const accent = lang === 'ja' && item.kind === 'w' ? pitchOf(item.data.id) : undefined;
  const pitchReading = item.kind === 'w' ? item.data.reading ?? (/^[\u3040-\u30ffー]+$/.test(item.data.term) ? item.data.term : '') : '';
  const note = item.kind === 'w' || item.kind === 'p' ? item.data.note : item.kind === 'k' || item.kind === 'j' ? item.data.mnemonic : undefined;
  return (
    <div className="learn">
      <div className="badge-new">NEW</div>
      {item.kind === 'w' && <Sprite emoji={item.data.emoji} size={110} bounce />}
      {item.kind === 'k' && <div className="kana-big">{item.data.char}</div>}
      {item.kind === 'j' ? (
        <>
          <div className="kana-big">{item.data.char}</div>
          <div className="q-meaning">{item.data.meanings.join(', ')}</div>
          <div className="kanji-readings">
            {item.data.on.length > 0 && <span><small>on’yomi (Chinese-style)</small> <span lang="ja">{item.data.on.join('、')}</span></span>}
            {item.data.kun.length > 0 && <span><small>kun’yomi (Japanese)</small> <span lang="ja">{item.data.kun.join('、')}</span></span>}
          </div>
          <div className="examples">
            {item.data.examples.map((e) => (
              <button key={e.word} className="example" onClick={() => say({ lang, text: e.reading })}>
                <b className="lang-ja" lang="ja">{e.word}</b> <span>{e.reading}</span> <small>{e.meaning}</small>
              </button>
            ))}
          </div>
        </>
      ) : item.kind === 'k' ? (
        <div className="q-meaning">“{item.data.romaji}”</div>
      ) : (
        <TText
          lang={lang}
          text={itemText(item)}
          romaji={romajiOf(item)}
          meaning={itemMeaning(item)}
          literal={item.kind === 'p' ? item.data.literal : undefined}
          size="lg"
          center
          forceMeaning
        />
      )}
      {item.kind === 'w' && item.data.reading && lang === 'ig' && <div className="tone-reading">tones: {item.data.reading}</div>}
      {accent !== undefined && pitchReading && <PitchLine reading={pitchReading} accent={accent} />}
      {char && lang === 'ja' && [...char].length === 1 && (
        writing ? (
          <WritePad char={char} size={240} />
        ) : (
          <Btn kind="soft" onClick={() => setWriting(true)}>
            <PenLine size={18} /> Write it
          </Btn>
        )
      )}
      <SpeakBtn opts={so} auto size="lg" />
      {note && <div className="note"><Lightbulb size={16} /> <Ruby lang={lang} text={note} /></div>}
      {item.kind !== 'j' && (
        <>
          <div className="q-instr">Say it twice out loud, copying the sound.</div>
          <RecordCompare model={so} compact />
        </>
      )}
      <Btn big onClick={onNext}>
        Got it →
      </Btn>
    </div>
  );
}

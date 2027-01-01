import { kanaShare, toRomaji } from '../lib/romaji';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import type { LangId, ReadingPassage, Story } from '../content/types';
import { say, stopAll } from '../lib/audio';
import { lineOpts, rubyToKana } from '../lib/packs';
import { sfx } from '../lib/sfx';
import { useSettings } from '../lib/store';
import { Btn, IconBtn, Ruby, shuffle, SpeakBtn, Sprite, TText } from './ui';
import { Check, Ear, Eye, Volume2, VolumeX } from './Icon';
import { Mascot } from './Mascot';

const ANIMS = [
  { y: [0, -14, 0] },
  { rotate: [0, -8, 8, 0] },
  { x: [0, 12, -12, 0] },
  { scale: [1, 1.12, 1] },
];

export function StoryPlayer({ lang, story, onDone }: { lang: LangId; story: Story; onDone: (right: number, total: number) => void }) {
  const st = useSettings();
  const [page, setPage] = useState(0);
  const [auto, setAuto] = useState(true);
  const [quiz, setQuiz] = useState(false);
  const [gloss, setGloss] = useState<string | null>(null);
  // Igbo is learned by ear: hear each page with only the picture, then see the words.
  const [listenFirst, setListenFirst] = useState(lang === 'ig');
  const [shown, setShown] = useState(false);
  const p = story.pages[page];

  useEffect(() => {
    setGloss(null);
    setShown(false);
    if (!quiz && auto) {
      const t = window.setTimeout(() => say(lineOpts(lang, p.text, p.reading)), 500);
      return () => {
        window.clearTimeout(t);
        stopAll();
      };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, quiz]);

  if (quiz) return <QuizBlock questions={story.questions} onDone={onDone} />;

  return (
    <div className="story">
      <div className="story-top">
        <b className={`lang-${lang}`} lang={lang}>
          <Ruby lang={lang} text={story.title} />
        </b>
        <span className="hint">{story.titleEn}</span>
        <button className={`chip small ${listenFirst ? 'on' : ''}`} aria-pressed={listenFirst} onClick={() => setListenFirst(!listenFirst)}>
          <Ear size={14} /> Listen first
        </button>
        <IconBtn label={auto ? 'Read aloud: on' : 'Read aloud: off'} active={auto} onClick={() => setAuto(!auto)}>
          {auto ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </IconBtn>
      </div>
      <div className="dots">
        {story.pages.map((_, i) => (
          <span key={i} className={i === page ? 'on' : i < page ? 'done' : ''} />
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={page}
          className={`scene bg-${p.bg}`}
          initial={{ opacity: 0, x: 60, rotate: 2 }}
          animate={{ opacity: 1, x: 0, rotate: 0 }}
          exit={{ opacity: 0, x: -60, rotate: -2 }}
          transition={{ type: 'spring', stiffness: 200, damping: 22 }}
        >
          <div className="scene-deco" />
          <div className="scene-actors">
            {p.scene.map((e, i) => (
              <motion.div key={i} animate={st.reduceMotion ? {} : ANIMS[(i + page) % ANIMS.length]} transition={{ repeat: Infinity, duration: 2 + i * 0.4, ease: 'easeInOut', delay: i * 0.2 }}>
                <Sprite emoji={e} size={p.scene.length > 2 ? 72 : 96} delay={i * 0.12} />
              </motion.div>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
      <div className="story-text">
        {listenFirst && !shown ? (
          <div className="listen-first">
            <div className="hint">Listen and look at the picture. What is happening? Play it again as often as you like.</div>
            <Btn kind="soft" onClick={() => setShown(true)}>
              <Eye size={18} /> Show the words
            </Btn>
          </div>
        ) : (
          <TText lang={lang} text={p.text} romaji={p.romaji} meaning={p.meaning} size="md" center />
        )}
        <SpeakBtn opts={lineOpts(lang, p.text, p.reading)} />
        {(!listenFirst || shown) && p.gloss && p.gloss.length > 0 && (
          <div className="gloss">
            {p.gloss.map((g) => (
              <button key={g.w} className={`gloss-w ${gloss === g.w ? 'on' : ''}`} onClick={() => (setGloss(gloss === g.w ? null : g.w), say(lineOpts(lang, g.w)))}>
                <span className={`lang-${lang}`} lang={lang}>
                  <Ruby lang={lang} text={g.w} />
                </span>
                {gloss === g.w && <small>{g.m}</small>}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="row between">
        <Btn kind="ghost" disabled={page === 0} onClick={() => setPage(page - 1)}>
          ← Back
        </Btn>
        {page < story.pages.length - 1 ? (
          <Btn onClick={() => (sfx.whoosh(), setPage(page + 1))}>Next page →</Btn>
        ) : (
          <Btn kind="good" onClick={() => (stopAll(), setQuiz(true))}>
            Quick quiz →
          </Btn>
        )}
      </div>
    </div>
  );
}

export function QuizBlock({ questions, onDone }: { questions: { q: string; options: string[]; answer: number }[]; onDone: (right: number, total: number) => void }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  const [order] = useState(() => questions.map((q) => shuffle(q.options.map((_, k) => k))));
  if (!questions.length) {
    return (
      <Btn big kind="good" onClick={() => onDone(0, 0)}>
        Finish <Check size={18} />
      </Btn>
    );
  }
  if (i >= questions.length) {
    return (
      <div className="chat-end">
        <Mascot mood={right === questions.length ? 'cheer' : 'happy'} size={80} />
        <div>
          <b>
            {right} / {questions.length} right
          </b>
        </div>
        <Btn big kind="good" onClick={() => onDone(right, questions.length)}>
          Done <Check size={18} />
        </Btn>
      </div>
    );
  }
  const q = questions[i];
  return (
    <div className="quiz">
      <div className="q-instr">
        Question {i + 1} of {questions.length}
      </div>
      <div className="q-meaning">{q.q}</div>
      <div className="opts">
        {order[i].map((k) => {
          const state = picked === null ? '' : k === q.answer ? 'right' : picked === k ? 'wrong' : 'dim';
          return (
            <motion.button
              key={k}
              className={`opt ${state}`}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                if (picked !== null) return;
                setPicked(k);
                if (k === q.answer) {
                  sfx.good();
                  setRight(right + 1);
                } else sfx.bad();
              }}
            >
              <span className="opt-label">{q.options[k]}</span>
            </motion.button>
          );
        })}
      </div>
      {picked !== null && (
        <Btn big onClick={() => (setPicked(null), setI(i + 1))}>
          Next →
        </Btn>
      )}
    </div>
  );
}

export function ReadingPlayer({ lang, reading, onDone }: { lang: LangId; reading: ReadingPassage; onDone: (right: number, total: number) => void }) {
  const [showEn, setShowEn] = useState(false);
  const [quiz, setQuiz] = useState(false);
  // Kana you haven't learned yet: offer romaji under each sentence, so the text is still usable.
  const [share] = useState(() => (lang === 'ja' ? kanaShare(reading.text) : 1));
  const [romaji, setRomaji] = useState(false);
  if (quiz) return <QuizBlock questions={reading.questions} onDone={onDone} />;
  const sentences = reading.text.split(/(?<=[。！？.!?])\s*/).filter(Boolean);
  return (
    <div className="reading">
      <div className="row between">
        <b className={`lang-${lang}`} lang={lang}>
          <Ruby lang={lang} text={reading.title} />
        </b>
        <span className="pill">Level {reading.level}</span>
      </div>
      <div className="hint">Tap a sentence to hear it. Read it twice: once for the gist, once for detail.</div>
      {lang === 'ja' && share < 0.9 && !/[\u3400-\u9fff]/.test(rubyToKana(reading.text)) && (
        <div className="hint">
          You know {Math.round(share * 100)}% of the kana here. Sound out the ones you know, and turn on romaji help for the rest.
        </div>
      )}
      <div className={`reading-text lang-${lang}`} lang={lang}>
        {sentences.map((s, i) => (
          <motion.button key={i} className="sentence" whileTap={{ scale: 0.98 }} onClick={() => say(lineOpts(lang, s))}>
            <Ruby lang={lang} text={s} />
            {romaji && <span className="reading-romaji">{toRomaji(s)}</span>}
          </motion.button>
        ))}
      </div>
      <div className="row gap">
        <SpeakBtn opts={lineOpts(lang, reading.text)} label="Read all" />
        <Btn kind="soft" onClick={() => setShowEn(!showEn)}>
          {showEn ? 'Hide English' : 'Show English'}
        </Btn>
        {lang === 'ja' && !/[\u3400-\u9fff]/.test(rubyToKana(reading.text)) && (
          <Btn kind="soft" onClick={() => setRomaji(!romaji)}>
            {romaji ? 'Hide romaji' : 'Romaji help'}
          </Btn>
        )}
      </div>
      {showEn && <div className="translation">{reading.translation}</div>}
      <Btn big kind="good" onClick={() => (stopAll(), setQuiz(true))}>
        Check understanding →
      </Btn>
    </div>
  );
}

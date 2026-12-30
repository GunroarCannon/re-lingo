import confetti from 'canvas-confetti';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { LangId } from '../content/types';
import { ChatPlayer } from '../components/Chat';
import { Mascot, type Mood } from '../components/Mascot';
import { LearnCard, pickMode, QuizCard, sayOpts, romajiOf, type QuizMode } from '../components/Quiz';
import { ReadingPlayer, StoryPlayer } from '../components/Story';
import { Bar, Btn, IconBtn, Pop, RecordCompare, SpeakBtn, TimerRing, TText } from '../components/ui';
import { stopAll } from '../lib/audio';
import { indexPack, itemMeaning, itemText, type Item } from '../lib/packs';
import { sfx } from '../lib/sfx';
import { addCard, dueKeys } from '../lib/srs';
import { getState, liveStreak, logStudy, setState, today, useStore } from '../lib/store';

type StepId = 'review' | 'learn' | 'shadow' | 'chat' | 'story' | 'checkin';
const STEPS: { id: StepId; label: string; icon: string; share: number; why: string }[] = [
  { id: 'review', label: 'Warm-up review', icon: '🔁', share: 0.2, why: 'Pulling words back from memory, right before you would forget them, is what makes them stick.' },
  { id: 'learn', label: 'New words', icon: '✨', share: 0.22, why: 'A few new items at a time, each heard, said aloud and tested straight away.' },
  { id: 'shadow', label: 'Listen & shadow', icon: '🎧', share: 0.18, why: 'Listen first, then speak along with the voice. Copy the melody before the words.' },
  { id: 'chat', label: 'Chat', icon: '💬', share: 0.22, why: 'Use what you know in a real exchange. Pick a reply, then say it out loud.' },
  { id: 'story', label: 'Story time', icon: '📖', share: 0.13, why: 'Lots of easy, understandable input: the engine of fluency.' },
  { id: 'checkin', label: 'Check-in', icon: '✅', share: 0.05, why: 'Notice how it went, so the next session can aim at what felt hard.' },
];

interface Stats {
  correct: number;
  total: number;
  xp: number;
  learned: number;
}

export function Session({ lang, onExit }: { lang: LangId; onExit: () => void }) {
  const minutes = useStore((s) => s.settings.sessionMinutes);
  const totalSec = minutes * 60;
  const [stepIdx, setStepIdx] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [stepStart, setStepStart] = useState(0);
  const [paused, setPaused] = useState(false);
  const [stats, setStats] = useState<Stats>({ correct: 0, total: 0, xp: 0, learned: 0 });
  const [intro, setIntro] = useState(true);
  const step = STEPS[stepIdx];
  const budget = step.share * totalSec;
  const stepLeft = Math.max(0, budget - (elapsed - stepStart));
  const timeUp = stepLeft <= 0 && step.id !== 'checkin';

  useEffect(() => {
    if (paused || intro) return;
    const t = window.setInterval(() => {
      if (document.hidden) return;
      setElapsed((e) => e + 1);
    }, 1000);
    return () => window.clearInterval(t);
  }, [paused, intro]);

  useEffect(() => {
    if (timeUp) sfx.tick();
  }, [timeUp]);

  const add = (d: Partial<Stats>) =>
    setStats((s) => ({ correct: s.correct + (d.correct ?? 0), total: s.total + (d.total ?? 0), xp: s.xp + (d.xp ?? 0), learned: s.learned + (d.learned ?? 0) }));

  const next = () => {
    stopAll();
    sfx.whoosh();
    setStepIdx((i) => Math.min(STEPS.length - 1, i + 1));
    setStepStart(elapsed);
  };

  if (intro) {
    return (
      <div className="screen session">
        <div className="session-intro">
          <Mascot mood="cheer" size={120} />
          <h1>{minutes} minutes. Let’s go!</h1>
          <div className="plan">
            {STEPS.map((s, i) => (
              <motion.div key={s.id} className="plan-step" initial={{ x: -30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: i * 0.08 }}>
                <span className="plan-icon">{s.icon}</span>
                <div>
                  <b>
                    {s.label} <small>· {Math.max(1, Math.round(s.share * minutes))} min</small>
                  </b>
                  <div className="hint">{s.why}</div>
                </div>
              </motion.div>
            ))}
          </div>
          <div className="row gap center">
            <Btn kind="ghost" onClick={onExit}>
              Not now
            </Btn>
            <Btn big onClick={() => (sfx.level(), setIntro(false))}>
              Start ▶
            </Btn>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="screen session">
      <div className="session-bar">
        <IconBtn
          label="Quit session"
          onClick={() => {
            if (confirm('End this session early? Your progress so far is saved.')) {
              stopAll();
              if (elapsed > 60) logStudy(Math.round(elapsed / 60), stats.xp);
              onExit();
            }
          }}
        >
          ✕
        </IconBtn>
        <div className="steps-track">
          {STEPS.map((s, i) => (
            <div key={s.id} className={`st ${i < stepIdx ? 'done' : i === stepIdx ? 'on' : ''}`} title={s.label}>
              <span>{i < stepIdx ? '✓' : s.icon}</span>
            </div>
          ))}
        </div>
        <button className="timer-btn" onClick={() => setPaused(!paused)} title={paused ? 'Resume' : 'Pause'}>
          <TimerRing total={totalSec} left={Math.max(0, totalSec - elapsed)} size={58} label={paused ? 'paused' : undefined} />
        </button>
      </div>
      <div className="step-head">
        <span className="step-icon">{step.icon}</span>
        <b>{step.label}</b>
        {step.id !== 'checkin' && <span className={`step-time ${timeUp ? 'up' : ''}`}>{timeUp ? 'time’s up, finish this one' : `${Math.ceil(stepLeft / 60)} min`}</span>}
      </div>
      <AnimatePresence>
        {timeUp && (
          <motion.div className="timeup" initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }}>
            ⏱ Time for this part is up.
            <Btn kind="gold" onClick={next}>
              Next part →
            </Btn>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="step-body">
        {step.id === 'review' && <ReviewStep lang={lang} onStats={add} onDone={next} timeUp={timeUp} />}
        {step.id === 'learn' && <LearnStep lang={lang} onStats={add} onDone={next} timeUp={timeUp} />}
        {step.id === 'shadow' && <ShadowStep lang={lang} onStats={add} onDone={next} />}
        {step.id === 'chat' && <ChatStep lang={lang} onStats={add} onDone={next} />}
        {step.id === 'story' && <StoryStep lang={lang} onStats={add} onDone={next} />}
        {step.id === 'checkin' && <CheckinStep lang={lang} stats={stats} minutes={Math.max(1, Math.round(elapsed / 60))} onExit={onExit} />}
      </div>
    </div>
  );
}

type StepProps = { lang: LangId; onStats: (d: Partial<Stats>) => void; onDone: () => void; timeUp?: boolean };

function Empty({ text, onDone, mood = 'happy' }: { text: string; onDone: () => void; mood?: Mood }) {
  return (
    <div className="empty">
      <Mascot mood={mood} size={90} />
      <p>{text}</p>
      <Btn big onClick={onDone}>
        Next part →
      </Btn>
    </div>
  );
}

// ---------- Review ----------

function ReviewStep({ lang, onStats, onDone }: StepProps) {
  const idx = indexPack(lang);
  const queue = useMemo(() => {
    let keys = dueKeys(lang).slice(0, 24);
    if (keys.length < 6) {
      const intro = getState().progress[lang].introduced.filter((k) => idx.items.has(k));
      const extra = intro.slice(-12).filter((k) => !keys.includes(k));
      keys = [...keys, ...extra.sort(() => Math.random() - 0.5).slice(0, 6 - keys.length)];
    }
    return keys.map((k) => idx.items.get(k)!).filter(Boolean);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);
  const [q, setQ] = useState<Item[]>(queue);
  const [n, setN] = useState(0);
  const [mode, setMode] = useState<QuizMode>(() => (queue[0] ? pickMode(lang, queue[0], 0) : 'listen'));
  if (!q.length) return <Empty text="Nothing to review yet. That changes after today!" onDone={onDone} />;
  if (n >= q.length) return <Empty text={`Review done: ${n} cards. Your memory thanks you.`} onDone={onDone} mood="cheer" />;
  const it = q[n];
  return (
    <>
      <Bar value={n / q.length} />
      <Pop k={it.key + n}>
        <QuizCard
          lang={lang}
          item={it}
          mode={mode}
          onAnswer={(ok) => {
            onStats({ correct: ok ? 1 : 0, total: 1, xp: ok ? 10 : 2 });
            const nq = ok ? q : [...q, it]; // missed cards come back later in this review
            setQ(nq);
            const nn = n + 1;
            setN(nn);
            if (nq[nn]) setMode(pickMode(lang, nq[nn], nn));
          }}
        />
      </Pop>
    </>
  );
}

// ---------- Learn ----------

/** Items to teach next, advancing units when one is exhausted. */
export function nextNewItems(lang: LangId, n: number): Item[] {
  const idx = indexPack(lang);
  const prog = getState().progress[lang];
  const known = new Set(prog.introduced);
  const out: Item[] = [];
  for (let u = prog.unit; u < idx.pack.units.length && out.length < n; u++) {
    for (const k of idx.unitItems.get(idx.pack.units[u].id) ?? []) {
      if (!known.has(k)) out.push(idx.items.get(k)!);
      if (out.length >= n) break;
    }
    if (out.length) break; // stay inside one unit per session
  }
  return out;
}

export function syncUnit(lang: LangId) {
  const idx = indexPack(lang);
  setState((s) => {
    const p = s.progress[lang];
    const known = new Set(p.introduced);
    while (p.unit < idx.pack.units.length - 1) {
      const u = idx.pack.units[p.unit];
      const keys = idx.unitItems.get(u.id) ?? [];
      const allItems = keys.every((k) => known.has(k));
      const extrasDone = (!u.dialogue || p.doneDialogues.includes(u.dialogue)) && (!u.story || p.doneStories.includes(u.story) || (!!u.reading && p.doneReadings.includes(u.reading)));
      if (allItems && extrasDone) p.unit += 1;
      else break;
    }
  });
}

function LearnStep({ lang, onStats, onDone }: StepProps) {
  const idx = indexPack(lang);
  const per = useStore((s) => s.settings.newPerSession);
  const [items] = useState(() => nextNewItems(lang, per));
  const unit = idx.pack.units[getState().progress[lang].unit];
  const grammar = useMemo(() => {
    const seen = new Set(getState().progress[lang].introduced);
    const gid = (unit?.grammar ?? []).find((g) => !seen.has(`${lang}:g:${g}`));
    return gid ? idx.grammar.get(gid) : undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [phase, setPhase] = useState<'goal' | 'grammar' | number>('goal');
  const [quizzing, setQuizzing] = useState(false);
  const allDone = typeof phase === 'number' && phase >= items.length;
  useEffect(() => {
    if (allDone) syncUnit(lang);
  }, [allDone, lang]);

  if (!items.length && !grammar) return <Empty text="You’ve met every item in the course! Reviews and stories will keep them fresh." onDone={onDone} mood="cheer" />;

  if (phase === 'goal' && unit) {
    return (
      <Pop k="goal">
        <div className="learn">
          <div className="badge-new">UNIT {getState().progress[lang].unit + 1}</div>
          <h2>{unit.title}</h2>
          <div className="goal">🎯 {unit.goal}</div>
          <div className="hint">{items.length} new things today.</div>
          <Btn big onClick={() => setPhase(grammar ? 'grammar' : 0)}>
            Let’s learn →
          </Btn>
        </div>
      </Pop>
    );
  }
  if (phase === 'grammar' && grammar) {
    return (
      <Pop k="grammar">
        <div className="learn grammar-card">
          <div className="badge-new">PATTERN</div>
          <h2>{grammar.title}</h2>
          <div className={`pattern lang-${lang}`}>{grammar.pattern}</div>
          <p>{grammar.explanation}</p>
          <div className="examples">
            {grammar.examples.map((e, i) => (
              <div key={i} className="example-row">
                <TText lang={lang} text={e.text} romaji={e.romaji} meaning={e.meaning} size="sm" />
                <SpeakBtn opts={{ lang, text: e.text, speech: e.reading }} size="sm" />
              </div>
            ))}
          </div>
          <Btn
            big
            onClick={() => {
              setState((s) => {
                s.progress[lang].introduced.push(`${lang}:g:${grammar.id}`);
              });
              setPhase(0);
            }}
          >
            Makes sense →
          </Btn>
        </div>
      </Pop>
    );
  }
  const i = typeof phase === 'number' ? phase : 0;
  if (i >= items.length) {
    return <Empty text={`${items.length} new things learned. They’ll come back in review just in time.`} onDone={onDone} mood="cheer" />;
  }
  const it = items[i];
  const finishItem = () => {
    setQuizzing(false);
    setPhase(i + 1);
  };
  return (
    <>
      <Bar value={i / items.length} color="#7bf1a8" />
      <Pop k={it.key + (quizzing ? 'q' : 'l')}>
        {!quizzing ? (
          <LearnCard
            lang={lang}
            item={it}
            onNext={() => {
              addCard(it.key);
              setState((s) => {
                if (!s.progress[lang].introduced.includes(it.key)) s.progress[lang].introduced.push(it.key);
              });
              onStats({ learned: 1, xp: 5 });
              setQuizzing(true);
            }}
          />
        ) : (
          <QuizCard
            lang={lang}
            item={it}
            mode={it.kind === 'k' ? 'kana' : it.kind === 'j' ? 'kanjiMeaning' : lang === 'ig' ? 'listen' : 'recall'}
            onAnswer={(ok) => {
              onStats({ correct: ok ? 1 : 0, total: 1, xp: ok ? 10 : 2 });
              finishItem();
            }}
          />
        )}
      </Pop>
    </>
  );
}

// ---------- Shadow ----------

const SHADOW_PHASES = [
  { t: 'Listen only', d: 'Eyes closed if you like. Just catch the melody.' },
  { t: 'Listen and read', d: 'Now match the sounds to the words.' },
  { t: 'Speak along', d: 'Play it and talk at the same time, half a beat behind. Mumbling is fine.' },
  { t: 'Record & compare', d: 'Say it on your own, then hear the model and you back to back.' },
];

function ShadowStep({ lang, onStats, onDone }: StepProps) {
  const idx = indexPack(lang);
  const lines = useMemo(() => {
    const prog = getState().progress[lang];
    const phrases = prog.introduced.filter((k) => k.includes(':p:')).map((k) => idx.items.get(k)!).filter(Boolean);
    // Prefer native audio, then the most recent phrases.
    const native = phrases.filter((p) => p.kind === 'p' && p.data.audio);
    const pool = [...native.slice(-2), ...phrases.slice(-4).reverse()].filter((v, i, a) => a.indexOf(v) === i);
    if (pool.length < 2) {
      // Early on: shadow words instead.
      const words = prog.introduced.filter((k) => k.includes(':w:') || k.includes(':p:')).map((k) => idx.items.get(k)!).filter(Boolean);
      return words.slice(-3);
    }
    return pool.slice(0, 3);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [li, setLi] = useState(0);
  const [ph, setPh] = useState(0);
  if (!lines.length) return <Empty text="Learn a few phrases first, then we’ll shadow them." onDone={onDone} />;
  if (li >= lines.length) return <Empty text="Great shadowing. Your mouth is learning the music of the language." onDone={onDone} mood="cheer" />;
  const it = lines[li];
  const so = sayOpts(lang, it);
  return (
    <Pop k={it.key + ph}>
      <div className="shadow">
        <div className="dots">
          {SHADOW_PHASES.map((_, i) => (
            <span key={i} className={i === ph ? 'on' : i < ph ? 'done' : ''} />
          ))}
        </div>
        <h3>{SHADOW_PHASES[ph].t}</h3>
        <div className="hint">{SHADOW_PHASES[ph].d}</div>
        {ph === 0 ? (
          <div className="mystery">
            <Mascot mood="think" size={80} talk />
            <div className="hint">? ? ?</div>
          </div>
        ) : (
          <TText lang={lang} text={itemText(it)} romaji={romajiOf(it)} meaning={itemMeaning(it)} size="lg" center />
        )}
        <SpeakBtn opts={so} auto size="lg" />
        {ph === 3 && <RecordCompare model={so} />}
        <Btn
          big
          onClick={() => {
            if (ph < 3) setPh(ph + 1);
            else {
              onStats({ xp: 10 });
              setPh(0);
              setLi(li + 1);
            }
          }}
        >
          {ph < 3 ? 'Next →' : li < lines.length - 1 ? 'Next line →' : 'Done ✓'}
        </Btn>
      </div>
    </Pop>
  );
}

// ---------- Chat ----------

function pickDialogue(lang: LangId) {
  const idx = indexPack(lang);
  const prog = getState().progress[lang];
  const units = idx.pack.units;
  for (let u = 0; u <= prog.unit && u < units.length; u++) {
    const d = units[u].dialogue;
    if (d && !prog.doneDialogues.includes(d)) return idx.dialogues.get(d);
  }
  // all current ones done: replay one at or below level
  const level = units[prog.unit]?.level ?? 1;
  const pool = idx.pack.dialogues.filter((d) => d.level <= level + 1);
  return pool[Math.floor(Math.random() * pool.length)] ?? idx.pack.dialogues[0];
}

function ChatStep({ lang, onStats, onDone }: StepProps) {
  const [d] = useState(() => pickDialogue(lang));
  if (!d) return <Empty text="No chat here yet." onDone={onDone} />;
  return (
    <ChatPlayer
      lang={lang}
      dialogue={d}
      onDone={(sc) => {
        onStats({ xp: 20 + sc.right * 5, correct: sc.right, total: sc.tries });
        setState((s) => {
          if (!s.progress[lang].doneDialogues.includes(d.id)) s.progress[lang].doneDialogues.push(d.id);
        });
        syncUnit(lang);
        onDone();
      }}
    />
  );
}

// ---------- Story / reading ----------

function pickStoryOrReading(lang: LangId): { kind: 'story'; id: string } | { kind: 'reading'; id: string } | null {
  const idx = indexPack(lang);
  const prog = getState().progress[lang];
  const units = idx.pack.units;
  for (let u = 0; u <= prog.unit && u < units.length; u++) {
    const un = units[u];
    if (un.story && !prog.doneStories.includes(un.story)) return { kind: 'story', id: un.story };
    if (un.reading && !prog.doneReadings.includes(un.reading)) return { kind: 'reading', id: un.reading };
  }
  const level = units[prog.unit]?.level ?? 1;
  const stories = idx.pack.stories.filter((s) => s.level <= level + 1);
  if (stories.length) return { kind: 'story', id: stories[Math.floor(Math.random() * stories.length)].id };
  return null;
}

function StoryStep({ lang, onStats, onDone }: StepProps) {
  const idx = indexPack(lang);
  const [pick] = useState(() => pickStoryOrReading(lang));
  if (!pick) return <Empty text="No story yet." onDone={onDone} />;
  const finish = (right: number, total: number) => {
    onStats({ xp: 15 + right * 5, correct: right, total });
    setState((s) => {
      const p = s.progress[lang];
      if (pick.kind === 'story' && !p.doneStories.includes(pick.id)) p.doneStories.push(pick.id);
      if (pick.kind === 'reading' && !p.doneReadings.includes(pick.id)) p.doneReadings.push(pick.id);
    });
    syncUnit(lang);
    onDone();
  };
  if (pick.kind === 'story') return <StoryPlayer lang={lang} story={idx.stories.get(pick.id)!} onDone={finish} />;
  return <ReadingPlayer lang={lang} reading={idx.readings.get(pick.id)!} onDone={finish} />;
}

// ---------- Check-in ----------

const MOODS = [
  { v: 1, e: '😫', t: 'Rough' },
  { v: 2, e: '😕', t: 'Meh' },
  { v: 3, e: '🙂', t: 'OK' },
  { v: 4, e: '😃', t: 'Good' },
  { v: 5, e: '🤩', t: 'Great' },
];
const HARD = ['Hearing it', 'Speaking', 'Remembering words', 'Reading', 'Tones / pitch', 'Kanji', 'Grammar', 'Nothing!'];

function CheckinStep({ lang, stats, minutes, onExit }: { lang: LangId; stats: Stats; minutes: number; onExit: () => void }) {
  const [mood, setMood] = useState(0);
  const [hard, setHard] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [saved, setSaved] = useState(false);
  const fired = useRef(false);
  const streakBefore = useStore((s) => liveStreak(s));
  const acc = stats.total ? Math.round((stats.correct / stats.total) * 100) : 100;

  const save = () => {
    if (saved) return;
    logStudy(minutes, stats.xp + 25);
    setState((s) => {
      s.checkins.push({ date: today(), at: Date.now(), lang, minutes, mood, hard, note, xp: stats.xp + 25, correct: stats.correct, total: stats.total });
      if (s.checkins.length > 400) s.checkins = s.checkins.slice(-400);
      const b = (id: string) => !s.badges.includes(id) && s.badges.push(id);
      if (s.checkins.length >= 1) b('first-session');
      if (s.streak >= 3) b('streak-3');
      if (s.streak >= 7) b('streak-7');
      if (s.streak >= 30) b('streak-30');
      if (acc === 100 && stats.total >= 8) b('perfect');
    });
    setSaved(true);
    sfx.level();
    if (!fired.current) {
      fired.current = true;
      confetti({ particleCount: 140, spread: 80, origin: { y: 0.6 }, colors: ['#ffd84d', '#ff8a3d', '#7b4dff', '#4de1ff', '#7bf1a8'] });
    }
  };

  if (saved) {
    const s = getState();
    return (
      <div className="checkin done">
        <Mascot mood="cheer" size={130} />
        <motion.h1 initial={{ scale: 0.5 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 300 }}>
          Session done!
        </motion.h1>
        <div className="stat-row">
          <div className="stat">
            <b>+{stats.xp + 25}</b>
            <small>XP</small>
          </div>
          <div className="stat">
            <b>{acc}%</b>
            <small>accuracy</small>
          </div>
          <div className="stat">
            <motion.b initial={{ scale: 0 }} animate={{ scale: [0, 1.4, 1] }} transition={{ delay: 0.3 }}>
              🔥 {s.streak}
            </motion.b>
            <small>day streak{s.streak > streakBefore ? ' ↑' : ''}</small>
          </div>
        </div>
        <div className="hint">
          {stats.learned} new · {stats.total} answers · {minutes} min
        </div>
        {hard.length > 0 && !hard.includes('Nothing!') && <div className="note">Next time I’ll lean on: {hard.join(', ').toLowerCase()}. Try the Practice tab for extra drills.</div>}
        <Btn big kind="gold" onClick={onExit}>
          Back home 🏠
        </Btn>
      </div>
    );
  }

  return (
    <div className="checkin">
      <h2>How did that feel?</h2>
      <div className="moods">
        {MOODS.map((m) => (
          <motion.button key={m.v} className={`mood ${mood === m.v ? 'on' : ''}`} whileTap={{ scale: 0.8 }} whileHover={{ scale: 1.15, rotate: -4 }} onClick={() => (sfx.pop(), setMood(m.v))}>
            <span>{m.e}</span>
            <small>{m.t}</small>
          </motion.button>
        ))}
      </div>
      <h3>What felt hard?</h3>
      <div className="chips">
        {HARD.map((h) => (
          <button key={h} className={`chip ${hard.includes(h) ? 'on' : ''}`} onClick={() => setHard(hard.includes(h) ? hard.filter((x) => x !== h) : [...hard, h])}>
            {h}
          </button>
        ))}
      </div>
      <textarea placeholder="A note for future you (optional): a word you keep mixing up, something you heard today…" value={note} onChange={(e) => setNote(e.target.value)} />
      <Btn big kind="good" disabled={!mood} onClick={save}>
        Save check-in ✓
      </Btn>
    </div>
  );
}

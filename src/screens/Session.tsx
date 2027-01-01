import { kanaShare } from '../lib/romaji';
import confetti from 'canvas-confetti';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { LangId } from '../content/types';
import { ChatPlayer } from '../components/Chat';
import { Mascot, type Mood } from '../components/Mascot';
import { LearnCard, pickMode, QuizCard, sayOpts, romajiOf, type QuizMode } from '../components/Quiz';
import { ReadingPlayer, StoryPlayer } from '../components/Story';
import { Bar, Btn, IconBtn, Pop, RecordCompare, Ruby, shuffle, SpeakBtn, TimerRing, TText } from '../components/ui';
import { cancelSequences, playSequence, say, soundSource, stopAll, wait } from '../lib/audio';
import { focus } from '../lib/focus';
import { indexPack, itemAudio, itemMeaning, itemText, type Item } from '../lib/packs';
import { sfx } from '../lib/sfx';
import { addCard, dueKeys } from '../lib/srs';
import { getState, liveStreak, logStudy, setState, today, useStore } from '../lib/store';
import { AkwaGame } from './Practice';
import { dailyListenTask, ListenTaskView } from './Listen';
import { PitchLine, pitchOf } from '../components/Pitch';
import { KanaReads, readableWords } from '../components/KanaReads';
import type { LucideIcon } from 'lucide-react';
import { ArrowRight, BookOpen, Check, CheckCircle2, Flame, Headphones, Home, Layers, MessageCircle, MoodFace, Pause, Play, Repeat, RotateCcw, Sparkles, Target, Timer, Trophy, Volume2, X } from '../components/Icon';
import { lastDone, markDone, syncUnit } from '../lib/progress';

type StepId = 'review' | 'learn' | 'shadow' | 'chat' | 'story' | 'recap' | 'checkin';
const STEPS: { id: StepId; label: string; icon: LucideIcon; share: number; why: string }[] = [
  { id: 'review', label: 'Warm-up review', icon: Repeat, share: 0.2, why: 'Pulling words back from memory, right before you would forget them, is what makes them stick.' },
  { id: 'learn', label: 'New words', icon: Sparkles, share: 0.22, why: 'A few new items at a time, each heard, said aloud and tested straight away.' },
  { id: 'shadow', label: 'Listen & shadow', icon: Headphones, share: 0.2, why: 'Listen first, then speak along with the voice. Copy the melody before the words.' },
  { id: 'chat', label: 'Chat', icon: MessageCircle, share: 0.2, why: 'Use what you know in a real exchange. Say your reply out loud.' },
  { id: 'story', label: 'Story time', icon: BookOpen, share: 0.13, why: 'Lots of easy, understandable input: the engine of fluency.' },
  { id: 'recap', label: 'Quick recap', icon: Layers, share: 0.05, why: 'Today’s new words once more after a break. Remembering after a gap is what makes them last.' },
  { id: 'checkin', label: 'Check-in', icon: CheckCircle2, share: 0.05, why: 'Notice how it went, so the next session can aim at what felt hard.' },
];

/** Time per part, per language: Igbo leans on listening, Japanese on reading. */
const SHARES: Record<LangId, Record<StepId, number>> = {
  ig: { review: 0.18, learn: 0.2, shadow: 0.24, chat: 0.18, story: 0.12, recap: 0.05, checkin: 0.03 },
  ja: { review: 0.18, learn: 0.2, shadow: 0.12, chat: 0.15, story: 0.27, recap: 0.05, checkin: 0.03 },
};
const shareOf = (id: StepId, lang: LangId) => SHARES[lang][id];
const labelOf = (id: StepId, lang: LangId, label: string) => (id === 'story' && lang === 'ja' ? 'Reading time' : label);

interface Stats {
  correct: number;
  total: number;
  xp: number;
  learned: number;
}

interface SavedSession {
  date: string;
  lang: LangId;
  stepIdx: number;
  elapsed: number;
  stats: Stats;
  logged: number; // minutes already written to the daily log
}
// Stored per language, so a Japanese session in between doesn't wipe a half-done Igbo one.
const SKEY_OLD = 'relingo.session';
const skey = (lang: LangId) => `relingo.session.${lang}`;
const loadSaved = (lang: LangId): SavedSession | null => {
  try {
    const s = JSON.parse(localStorage.getItem(skey(lang)) ?? localStorage.getItem(SKEY_OLD) ?? 'null') as SavedSession | null;
    return s && s.date === today() && s.lang === lang && s.stepIdx < STEPS.length - 1 ? s : null;
  } catch {
    return null;
  }
};
/** Clears this language's saved session, and the old single one only if it was this language's. */
function clearSaved(lang: LangId) {
  localStorage.removeItem(skey(lang));
  try {
    if ((JSON.parse(localStorage.getItem(SKEY_OLD) ?? 'null') as SavedSession | null)?.lang === lang) localStorage.removeItem(SKEY_OLD);
  } catch {
    localStorage.removeItem(SKEY_OLD);
  }
}
export const hasResumable = (lang: LangId) => !!loadSaved(lang);

/** Steps that have nothing to do right now are skipped. */
function stepEmpty(id: StepId, lang: LangId): boolean {
  if (id === 'review') return dueKeys(lang).length === 0 && getState().progress[lang].introduced.filter((k) => !k.includes(':g:') && !k.includes(':rule:')).length === 0;
  if (id === 'shadow') return shadowLines(lang).length === 0;
  if (id === 'recap') return learnedToday(lang).length === 0;
  return false;
}

export function Session({ lang, onExit }: { lang: LangId; onExit: () => void }) {
  const minutes = useStore((s) => s.settings.sessionMinutes);
  const totalSec = minutes * 60;
  const [saved] = useState(() => loadSaved(lang));
  const [stepIdx, setStepIdx] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [stepStart, setStepStart] = useState(0);
  const [paused, setPaused] = useState(false);
  const [stats, setStats] = useState<Stats>({ correct: 0, total: 0, xp: 0, learned: 0 });
  const [intro, setIntro] = useState(true);
  const logged = useRef(0);
  const [f] = useState(() => focus(lang));
  const step = STEPS[stepIdx];
  // The time left is shared among the remaining parts, so a skipped part gives its time to the rest.
  const restShare = STEPS.slice(stepIdx).reduce((a, s) => a + shareOf(s.id, lang), 0);
  const budget = Math.max(45, ((totalSec - stepStart) * shareOf(step.id, lang)) / restShare);
  const stepLeft = Math.max(0, budget - (elapsed - stepStart));
  // The "time's up" banner shows only when this part has run over AND the session is behind its plan,
  // so a part that runs a little long in a session that is on time isn't interrupted.
  // New words never gets it: cutting a lesson in half leaves words shown but never quizzed.
  const plannedEnd = (STEPS.slice(0, stepIdx + 1).reduce((a, s) => a + shareOf(s.id, lang), 0) / STEPS.reduce((a, s) => a + shareOf(s.id, lang), 0)) * totalSec;
  const timeUp = stepLeft <= 0 && step.id !== 'checkin' && step.id !== 'learn' && elapsed >= plannedEnd;
  const allUp = elapsed >= totalSec && step.id !== 'checkin';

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

  // Save progress so closing the app doesn't lose the session or the day's minutes.
  useEffect(() => {
    if (intro) return;
    const s: SavedSession = { date: today(), lang, stepIdx, elapsed, stats, logged: logged.current };
    try {
      localStorage.setItem(skey(lang), JSON.stringify(s));
    } catch {
      /* ignore */
    }
  }, [intro, lang, stepIdx, elapsed, stats]);
  useEffect(() => {
    const flush = () => {
      if (intro) return;
      const m = Math.floor(elapsed / 60) - logged.current;
      if (m > 0) {
        logStudy(m, 0);
        logged.current += m;
        try {
          localStorage.setItem(skey(lang), JSON.stringify({ date: today(), lang, stepIdx, elapsed, stats, logged: logged.current }));
        } catch {
          /* ignore */
        }
      }
    };
    const vis = () => document.visibilityState === 'hidden' && flush();
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', vis);
    return () => {
      window.removeEventListener('pagehide', flush);
      document.removeEventListener('visibilitychange', vis);
    };
  }, [intro, elapsed, lang, stepIdx, stats]);

  // The phone's Back button ends the session the same way as the close button (App asks first).
  const leaveRef = useRef<() => void>(onExit);
  const checkedIn = useRef(false);
  useEffect(() => {
    const f = () => leaveRef.current();
    window.addEventListener('relingo:leave-session', f);
    return () => window.removeEventListener('relingo:leave-session', f);
  }, []);

  const add = (d: Partial<Stats>) =>
    setStats((s) => ({ correct: s.correct + (d.correct ?? 0), total: s.total + (d.total ?? 0), xp: s.xp + (d.xp ?? 0), learned: s.learned + (d.learned ?? 0) }));

  const goTo = (i: number) => {
    let n = Math.min(STEPS.length - 1, i);
    while (n < STEPS.length - 1 && stepEmpty(STEPS[n].id, lang)) n++;
    setStepIdx(n);
    setStepStart(elapsed);
  };
  const next = () => {
    cancelSequences();
    sfx.whoosh();
    goTo(stepIdx + 1);
  };
  const begin = (resume: boolean) => {
    sfx.level();
    if (resume && saved) {
      setElapsed(saved.elapsed);
      setStats(saved.stats);
      logged.current = saved.logged;
      setStepStart(saved.elapsed);
      setStepIdx(saved.stepIdx);
    } else {
      logged.current = 0;
      let n = 0;
      while (n < STEPS.length - 1 && stepEmpty(STEPS[n].id, lang)) n++;
      setStepIdx(n);
    }
    setIntro(false);
  };

  if (intro) {
    return (
      <div className="screen session">
        <div className="session-intro">
          <Mascot mood="cheer" size={120} />
          <h1>{minutes} minutes. Let’s go!</h1>
          {f.reasons.length > 0 && <div className="note">From your last check-ins, today leans on {f.reasons.join(', ')}.</div>}
          <div className="plan">
            {STEPS.map((s, i) => {
              const empty = stepEmpty(s.id, lang) && s.id !== 'checkin' && s.id !== 'recap';
              return (
                <motion.div key={s.id} className={`plan-step ${empty ? 'skip' : ''}`} initial={{ x: -30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: i * 0.08 }}>
                  <span className="plan-icon"><s.icon size={22} /></span>
                  <div>
                    <b>
                      {labelOf(s.id, lang, s.label)} <small>· {empty ? 'nothing yet, skipped' : `${Math.max(1, Math.round(shareOf(s.id, lang) * minutes))} min`}</small>
                    </b>
                    <div className="hint">{s.why}</div>
                  </div>
                </motion.div>
              );
            })}
          </div>
          {saved && (
            <Btn big kind="gold" onClick={() => begin(true)}>
              <RotateCcw size={18} /> Resume today’s session ({Math.floor(saved.elapsed / 60)} min in)
            </Btn>
          )}
          <div className="row gap center">
            <Btn kind="ghost" onClick={onExit}>
              Not now
            </Btn>
            <Btn big onClick={() => begin(false)}>
              <Play size={18} /> {saved ? 'Start fresh' : 'Start'}
            </Btn>
          </div>
        </div>
      </div>
    );
  }

  const endNow = () => {
    cancelSequences();
    if (!checkedIn.current) {
      const m = Math.round(elapsed / 60) - logged.current;
      if (elapsed > 60) logStudy(Math.max(0, m), stats.xp);
      logged.current += Math.max(0, m);
    }
    try {
      clearSaved(lang);
    } catch {
      /* ignore */
    }
    onExit();
  };
  // After the check-in is saved, leaving is just leaving: nothing more is logged and nothing is asked.
  const quit = () => {
    if (checkedIn.current || confirm('End this session early? Your progress so far is saved.')) endNow();
  };
  leaveRef.current = () => {
    if (checkedIn.current || confirm('End this session early? Your progress so far is saved.')) endNow();
    else history.pushState({ relingo: 'session' }, '');
  };

  return (
    <div className="screen session">
      <div className="session-bar">
        <IconBtn label="Quit session" onClick={quit}>
          <X size={20} />
        </IconBtn>
        <div className="steps-track" role="img" aria-label={`Part ${stepIdx + 1} of ${STEPS.length}: ${labelOf(step.id, lang, step.label)}`}>
          {STEPS.map((s, i) => (
            <div key={s.id} className={`st ${i < stepIdx ? 'done' : i === stepIdx ? 'on' : ''}`} title={s.label}>
              <span>{i < stepIdx ? <Check size={16} /> : <s.icon size={16} />}</span>
            </div>
          ))}
        </div>
        <button className="timer-btn" onClick={() => setPaused(!paused)} title={paused ? 'Resume' : 'Pause'} aria-label={paused ? 'Resume timer' : 'Pause timer'}>
          <TimerRing total={totalSec} left={Math.max(0, totalSec - elapsed)} size={58} label={paused ? 'paused' : <Pause size={10} />} />
        </button>
      </div>
      <div className="step-head">
        <span className="step-icon"><step.icon size={22} /></span>
        <b>{labelOf(step.id, lang, step.label)}</b>
        {step.id !== 'checkin' && (
          <>
            <span className={`step-time ${timeUp ? 'up' : ''}`}>{timeUp ? 'time’s up' : stepLeft <= 0 ? 'nearly done' : `${Math.ceil(stepLeft / 60)} min`}</span>
            <button className="chip small" onClick={next}>
              Skip →
            </button>
          </>
        )}
      </div>
      <AnimatePresence>
        {allUp ? (
          <motion.div key="all" className="timeup gold" initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }}>
            <Trophy size={18} /> {minutes} minutes done! Finish this bit, or wrap up now.
            <Btn kind="gold" onClick={() => (stopAll(), setStepIdx(STEPS.length - 1))}>
              Check in →
            </Btn>
          </motion.div>
        ) : (
          timeUp && (
            <motion.div key="step" className="timeup" initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }}>
              <Timer size={18} /> Time for this part is up.
              <Btn kind="gold" onClick={next}>
                Next part →
              </Btn>
            </motion.div>
          )
        )}
      </AnimatePresence>
      <div className="step-body">
        {step.id === 'review' && <ReviewStep lang={lang} onStats={add} onDone={next} />}
        {step.id === 'learn' && <LearnStep lang={lang} onStats={add} onDone={next} />}
        {step.id === 'shadow' && <ShadowStep lang={lang} onStats={add} onDone={next} />}
        {step.id === 'chat' && <ChatStep lang={lang} onStats={add} onDone={next} />}
        {step.id === 'story' && <StoryStep lang={lang} onStats={add} onDone={next} />}
        {step.id === 'recap' && <RecapStep lang={lang} onStats={add} onDone={next} />}
        {step.id === 'checkin' && (
          <CheckinStep
            lang={lang}
            stats={stats}
            minutes={Math.max(1, Math.round(elapsed / 60))}
            alreadyLogged={logged.current}
            onSaved={() => {
              checkedIn.current = true;
              logged.current = Math.max(1, Math.round(elapsed / 60));
            }}
            onExit={() => {
              try {
                clearSaved(lang);
              } catch {
                /* ignore */
              }
              onExit();
            }}
          />
        )}
      </div>
    </div>
  );
}

type StepProps = { lang: LangId; onStats: (d: Partial<Stats>) => void; onDone: () => void };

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
    const cap = focus(lang).memory ? 34 : 24;
    let keys = dueKeys(lang).slice(0, cap);
    if (keys.length < 6) {
      const intro = getState().progress[lang].introduced.filter((k) => idx.items.has(k));
      const extra = intro.slice(-12).filter((k) => !keys.includes(k));
      keys = [...keys, ...extra.sort(() => Math.random() - 0.5).slice(0, 6 - keys.length)];
    }
    return keys
      .map((k) => idx.items.get(k)!)
      .filter(Boolean)
      .filter((it) => !(it.kind === 'p' && it.data.tags.includes('listening')));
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

/**
 * Items to teach next. Stays inside one unit and mixes at most 3 kana with words and phrases,
 * so Japanese sessions have something to say and shadow from day one.
 */
export function nextNewItems(lang: LangId, n: number): { unit: number; items: Item[] } {
  const idx = indexPack(lang);
  const prog = getState().progress[lang];
  const known = new Set(prog.introduced);
  // Start from the first unit with anything left, so items added to an earlier unit later on still get taught,
  // and fill the rest of the session from the units after it.
  const cap = getState().settings.kanaPace === 'steady' ? Math.min(3, n) : n;
  const picked: string[] = [];
  let kanaTaken = 0;
  let lastUnit = -1;
  for (let u = 0; u < idx.pack.units.length && picked.length < n; u++) {
    const pend = (idx.unitItems.get(idx.pack.units[u].id) ?? []).filter((k) => !known.has(k));
    if (!pend.length) continue;
    const kana = pend.filter((k) => k.includes(':k:'));
    const other = pend.filter((k) => !k.includes(':k:'));
    const room = n - picked.length;
    // Kana sprint: someone who knows how kana work can take a whole session of them.
    let pick = [...kana.slice(0, Math.max(0, cap - kanaTaken)), ...other].slice(0, room);
    if (pick.length < room) pick = [...pick, ...kana.filter((k) => !pick.includes(k)).slice(0, room - pick.length)];
    // keep the teaching order: kana, then words, kanji, phrases
    const order = new Map(pend.map((k, i) => [k, i]));
    pick.sort((a, b) => (order.get(a) ?? 0) - (order.get(b) ?? 0));
    kanaTaken += pick.filter((k) => k.includes(':k:')).length;
    picked.push(...pick);
    lastUnit = u;
    // A unit still holding kana waits for the next session before moving on.
    if (pend.length > pick.length) break;
  }
  if (picked.length) return { unit: Math.max(lastUnit, Math.min(prog.unit, idx.pack.units.length - 1)), items: picked.map((k) => idx.items.get(k)!) };
  return { unit: idx.pack.units.length, items: [] };
}

// The day's new items are saved, so a reload continues the same batch instead of starting a second one.
const LKEY_OLD = 'relingo.learnToday';
const lkey = (lang: LangId) => `relingo.learnToday.${lang}`;
const readLearn = (lang: LangId) => JSON.parse(localStorage.getItem(lkey(lang)) ?? localStorage.getItem(LKEY_OLD) ?? 'null') as LearnToday | null;
type LearnToday = { date: string; lang: LangId; unit: number; keys: string[] };
export function learnedToday(lang: LangId): string[] {
  try {
    const t = readLearn(lang);
    if (!t || t.date !== today() || t.lang !== lang) return [];
    const intro = new Set(getState().progress[lang].introduced);
    return t.keys.filter((k) => intro.has(k));
  } catch {
    return [];
  }
}
function todaysItems(lang: LangId, per: number): { unit: number; items: Item[] } {
  const idx = indexPack(lang);
  try {
    const t = readLearn(lang);
    if (t && t.date === today() && t.lang === lang) {
      const intro = new Set(getState().progress[lang].introduced);
      const left = t.keys.filter((k) => !intro.has(k)).map((k) => idx.items.get(k)).filter(Boolean) as Item[];
      // Today's batch is finished: no second batch from a reload.
      return { unit: t.unit, items: left };
    }
  } catch {
    /* fall through */
  }
  const r = nextNewItems(lang, per);
  try {
    const prev = readLearn(lang);
    const keep = prev && prev.date === today() && prev.lang === lang ? prev.keys : [];
    localStorage.setItem(lkey(lang), JSON.stringify({ date: today(), lang, unit: r.unit, keys: [...keep, ...r.items.map((i) => i.key)] }));
  } catch {
    /* ignore */
  }
  return r;
}

/** First quiz on a brand-new item: recognition (what does it mean / which sound). */
function firstMode(lang: LangId, it: Item): QuizMode {
  if (it.kind === 'k') return 'kana';
  if (it.kind === 'j') return 'kanjiMeaning';
  const src = soundSource(sayOpts(lang, it));
  if (lang === 'ig') return src === 'native' || src === 'bank' ? 'listen' : 'read';
  return 'read';
}
/** Later quiz on the same item: harder, the other direction. */
function secondMode(lang: LangId, it: Item): QuizMode {
  if (it.kind === 'k') return soundSource(sayOpts(lang, it)) !== 'none' && !/[っッー]/.test(it.data.char) ? 'kanaSound' : 'kana';
  if (it.kind === 'j') return it.data.examples.length ? 'kanjiReading' : 'kanjiMeaning';
  return 'recall';
}

type LearnTask = { t: 'show'; it: Item } | { t: 'quiz'; it: Item; mode: QuizMode; retry?: boolean } | { t: 'grammar' } | { t: 'rule'; rule: keyof typeof KANA_RULES; family: Item[] } | { t: 'kanaread'; pool: [string, string, string][] };

/** Kana families taught as one rule instead of 25 separate shapes. */
const KANA_RULES = {
  dakuten: {
    title: 'Two little marks make a sound buzz',
    body: 'Add ゛ and the consonant gets your voice behind it. A small circle ゜ turns h into p. You already know the base shapes, so these are free.',
    rows: [['か ka', 'が ga'], ['さ sa', 'ざ za'], ['た ta', 'だ da'], ['は ha', 'ば ba'], ['は ha', 'ぱ pa']],
  },
  combo: {
    title: 'Small ゃ ゅ ょ squeeze two kana into one beat',
    body: 'Take a kana ending in i, add a small ya, yu or yo, and say them together as one beat, not two.',
    rows: [['き + ゃ', 'きゃ kya'], ['し + ゅ', 'しゅ shu'], ['ち + ょ', 'ちょ cho'], ['に + ゃ', 'にゃ nya']],
  },
  smalltsu: {
    title: 'A small っ is a tiny pause',
    body: 'It has no sound of its own. Stop for one beat, which doubles the next consonant. A long bar ー stretches the vowel before it.',
    rows: [['きて kite', 'きって kitte'], ['ビル biru', 'ビール bīru'], ['おばさん obasan', 'おばあさん obāsan']],
  },
} as const;
const ruleFor = (it: Item): keyof typeof KANA_RULES | undefined =>
  it.kind !== 'k' ? undefined : it.data.group === 'dakuten' ? 'dakuten' : it.data.group === 'combo' ? 'combo' : /[っッー]/.test(it.data.char) ? 'smalltsu' : undefined;
const BATCH = 3;

function LearnStep({ lang, onStats, onDone }: StepProps) {
  const idx = indexPack(lang);
  const per0 = useStore((s) => s.settings.newPerSession);
  const per = focus(lang).memory ? Math.max(3, per0 - 2) : per0;
  const [{ unit: unitIdx, items }] = useState(() => todaysItems(lang, per));
  const unit = idx.pack.units[unitIdx];
  const grammar = useMemo(() => {
    const intro = getState().progress[lang].introduced;
    const seen = new Set(intro);
    const gid = (unit?.grammar ?? []).find((g) => !seen.has(`${lang}:g:${g}`));
    if (gid) return idx.grammar.get(gid);
    // Grammar felt hard at the last check-in: show the newest pattern once more.
    if (focus(lang).grammar) {
      const last = [...intro].reverse().find((k) => k.startsWith(`${lang}:g:`));
      return last ? idx.grammar.get(last.slice(lang.length + 3)) : undefined;
    }
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Show 3, quiz those 3 mixed up, then the next 3, then one mixed round over everything.
  const [tasks, setTasks] = useState<LearnTask[]>(() => {
    const out: LearnTask[] = [];
    const ruled = new Set(getState().progress[lang].introduced.filter((k) => k.startsWith('ja:rule:')).map((k) => k.slice(8)));
    for (let b = 0; b < items.length; b += BATCH) {
      const batch = items.slice(b, b + BATCH);
      const batchStart = out.length; // a rule card only gathers kana from its own group of 3
      batch.forEach((it) => {
        const r = ruleFor(it);
        // Dakuten and small ya/yu/yo kana follow a rule, so today's whole family is shown on the rule card
        // instead of one card each. They are still quizzed one by one.
        if (r && r !== 'smalltsu') {
          const card = out.slice(batchStart).find((t): t is Extract<LearnTask, { t: 'rule' }> => t.t === 'rule' && t.rule === r);
          if (card) card.family.push(it);
          else out.push({ t: 'rule', rule: r, family: [it] });
          ruled.add(r);
          return;
        }
        if (r && !ruled.has(r)) {
          ruled.add(r);
          out.push({ t: 'rule', rule: r, family: [] });
        }
        out.push({ t: 'show', it });
      });
      shuffle(batch).forEach((it) => out.push({ t: 'quiz', it, mode: firstMode(lang, it) }));
      // The grammar card comes after the first group, but on a kana day it waits until the kana are done,
      // so the first minutes go on reading, not on a sentence pattern.
      const lastKana = items.map((it) => it.kind).lastIndexOf('k');
      const kanaDay = lang === 'ja' && items[0]?.kind === 'k';
      if (grammar && (kanaDay ? b <= lastKana && lastKana < b + BATCH : b === 0)) out.push({ t: 'grammar' });
      // New kana today: as soon as there are real words made only of kana you know, read a few.
      if (lang === 'ja' && !out.some((t) => t.t === 'kanaread') && items.slice(0, b + BATCH).some((it) => it.kind === 'k')) {
        const known = [...getState().progress.ja.introduced, ...items.slice(0, b + BATCH).map((i) => i.key)];
        const pool = shuffle(readableWords(known)).slice(0, 6);
        if (pool.length >= 3 || (b + BATCH >= items.length && pool.length >= 2)) out.push({ t: 'kanaread', pool });
      }
    }
    if (!items.length && grammar) out.push({ t: 'grammar' });
    return out;
  });
  const [ti, setTi] = useState<number | 'goal'>('goal');
  const answeredAt = useRef<number | 'goal'>('goal');
  const allDone = typeof ti === 'number' && ti >= tasks.length;
  useEffect(() => {
    if (allDone) syncUnit(lang);
  }, [allDone, lang]);

  if (!items.length && !grammar)
    return (
      <Empty
        text={learnedToday(lang).length ? 'Today’s new things are done. They come back once more in the recap.' : 'You’ve met every item in the course! Reviews and stories will keep them fresh.'}
        onDone={onDone}
        mood="cheer"
      />
    );

  if (ti === 'goal') {
    return (
      <Pop k="goal">
        <div className="learn">
          {unit && <div className="badge-new">UNIT {unitIdx + 1}</div>}
          {unit && <h2>{unit.title}</h2>}
          {unit && (
            <div className="goal">
              <Target size={18} /> {unit.goal}
            </div>
          )}
          <div className="hint">
            {items.length} new things today{items.length > BATCH ? `, in small groups of ${BATCH} with a quick quiz after each group` : ', then a quick quiz'}. They come back once more at the end of the session.
          </div>
          <Btn big onClick={() => setTi(0)}>
            Let’s learn →
          </Btn>
        </div>
      </Pop>
    );
  }
  if (ti >= tasks.length) {
    return <Empty text={`${items.length} new things learned. You’ll see them again at the end of this session, then in review just before you would forget.`} onDone={onDone} mood="cheer" />;
  }
  const task = tasks[ti];
  const go = () => setTi(ti + 1);
  const shown = tasks.slice(0, ti).reduce((n, t) => n + (t.t === 'show' ? 1 : t.t === 'rule' ? t.family.length : 0), 0);
  const bar = <Bar value={ti / tasks.length} color="#7bf1a8" />;

  if (task.t === 'grammar' && grammar) {
    return (
      <Pop k="grammar">
        <div className="learn grammar-card">
          <div className="badge-new">PATTERN</div>
          <h2><Ruby lang={lang} text={grammar.title} /></h2>
          <div className={`pattern lang-${lang}`} lang={lang}>
            <Ruby lang={lang} text={grammar.pattern} />
          </div>
          <p><Ruby lang={lang} text={grammar.explanation} /></p>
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
                if (!s.progress[lang].introduced.includes(`${lang}:g:${grammar.id}`)) s.progress[lang].introduced.push(`${lang}:g:${grammar.id}`);
              });
              go();
            }}
          >
            Makes sense →
          </Btn>
        </div>
      </Pop>
    );
  }
  if (task.t === 'kanaread') {
    const pool = task.pool;
    return (
      <>
        {bar}
        <Pop k={'kr' + ti}>
          <div className="learn">
            <div className="badge-new">READ</div>
            <h2>Real words you can read now</h2>
            <div className="hint">Every word here uses only kana you have learned. Sound each one out, then tap it to check.</div>
            <KanaReads pool={pool} />
            <Btn big onClick={go}>
              Done reading →
            </Btn>
          </div>
        </Pop>
      </>
    );
  }
  if (task.t === 'rule') {
    const r = KANA_RULES[task.rule];
    return (
      <>
        {bar}
        <Pop k={'rule' + ti}>
          <div className="learn grammar-card">
            <div className="badge-new">RULE</div>
            <h2>{r.title}</h2>
            <p>{r.body}</p>
            <div className="rule-rows">
              {r.rows.map(([a, b], i) => (
                <button key={i} className="rule-row" onClick={() => say({ lang: 'ja', text: b.split(' ')[0] })}>
                  <span className="lang-ja" lang="ja">{a}</span>
                  <ArrowRight size={18} />
                  <b className="lang-ja" lang="ja">{b}</b>
                  <Volume2 size={16} />
                </button>
              ))}
            </div>
            {task.family.length > 0 && (
              <>
                <div className="hint">Today’s new ones. Tap to hear each.</div>
                <div className="kana-reads">
                  {task.family.map((it) =>
                    it.kind === 'k' ? (
                      <button key={it.key} className="kana-read on" onClick={() => say({ lang: 'ja', text: it.data.char })}>
                        <span className="lang-ja" lang="ja">
                          {it.data.char}
                        </span>
                        <small>{it.data.romaji}</small>
                      </button>
                    ) : null,
                  )}
                </div>
              </>
            )}
            <Btn
              big
              onClick={() => {
                for (const it of task.family) addCard(it.key);
                setState((s) => {
                  const intro = s.progress.ja.introduced;
                  if (!intro.includes(`ja:rule:${task.rule}`)) intro.push(`ja:rule:${task.rule}`);
                  for (const it of task.family) if (!intro.includes(it.key)) intro.push(it.key);
                });
                if (task.family.length) onStats({ learned: task.family.length, xp: 5 * task.family.length });
                go();
              }}
            >
              Got the rule →
            </Btn>
          </div>
        </Pop>
      </>
    );
  }
  if (task.t === 'show') {
    const it = task.it;
    return (
      <>
        {bar}
        <div className="hint center">
          New {shown + 1} of {items.length}
        </div>
        <Pop k={it.key + 'l'}>
          <LearnCard
            lang={lang}
            item={it}
            onNext={() => {
              addCard(it.key);
              setState((s) => {
                if (!s.progress[lang].introduced.includes(it.key)) s.progress[lang].introduced.push(it.key);
              });
              onStats({ learned: 1, xp: 5 });
              go();
            }}
          />
        </Pop>
      </>
    );
  }
  if (task.t === 'quiz') {
    const it = task.it;
    return (
      <>
        {bar}
        <Pop k={it.key + 'q' + ti}>
          <QuizCard
            lang={lang}
            item={it}
            mode={task.mode}
            onAnswer={(ok) => {
              if (answeredAt.current === ti) return; // a double tap during the exit animation
              answeredAt.current = ti;
              onStats({ correct: ok ? 1 : 0, total: 1, xp: ok ? 10 : 2 });
              // A miss comes back once, a few questions later.
              if (!ok && !task.retry)
                setTasks((ts) => {
                  // Comes back a few questions later, before the next Read-words step.
                  const end = ts.findIndex((t, j) => j > ti && t.t === 'kanaread');
                  // If the Read step is right ahead, the miss waits until after it instead of coming straight back.
                  const at = end >= 0 && end - ti < 3 ? Math.min(ti + 4, ts.length) : Math.min(ti + 4, end < 0 ? ts.length : end);
                  return [...ts.slice(0, at), { ...task, retry: true }, ...ts.slice(at)];
                });
              go();
            }}
          />
        </Pop>
      </>
    );
  }
  return null;
}

// ---------- Recap ----------

/** About ten minutes after learning them, today's new items once more: real spacing inside one session. */
function RecapStep({ lang, onStats, onDone }: StepProps) {
  const idx = indexPack(lang);
  const [queue] = useState<Item[]>(() =>
    shuffle(learnedToday(lang))
      .slice(0, 6)
      .map((k) => idx.items.get(k))
      .filter(Boolean) as Item[],
  );
  const [i, setI] = useState(0);
  const [right, setRight] = useState(0);
  const [modes] = useState(() => queue.map((it) => secondMode(lang, it)));
  if (!queue.length) return <Empty text="Nothing new today to recap." onDone={onDone} />;
  if (i >= queue.length)
    return <Empty text={`${right} of ${queue.length} remembered after the break. That gap is what makes memories last.`} onDone={onDone} mood={right === queue.length ? 'cheer' : 'happy'} />;
  const it = queue[i];
  return (
    <>
      <div className="hint center">Today’s new things, after a break</div>
      <Bar value={i / queue.length} color="#ffd84d" />
      <Pop k={it.key + 'r'}>
        <QuizCard
          lang={lang}
          item={it}
          mode={modes[i]}
          onAnswer={(ok) => {
            if (ok) setRight((r) => r + 1);
            onStats({ correct: ok ? 1 : 0, total: 1, xp: ok ? 10 : 2 });
            setI(i + 1);
          }}
        />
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

const SHKEY = 'relingo.shadowedAt';
const shadowedAt = (): Record<string, number> => {
  try {
    return JSON.parse(localStorage.getItem(SHKEY) ?? '{}');
  } catch {
    return {};
  }
};

/** Lines to shadow: learned phrases, plus native recordings at your level, least recently shadowed first. */
export function shadowLines(lang: LangId): Item[] {
  const idx = indexPack(lang);
  const prog = getState().progress[lang];
  const level = idx.pack.units[Math.min(prog.unit, idx.pack.units.length - 1)]?.level ?? 1;
  const intro = new Set(prog.introduced);
  const seen = shadowedAt();
  const pool = new Map<string, Item>();
  for (const it of idx.items.values()) {
    if (it.kind !== 'p' && it.kind !== 'w') continue;
    const learned = intro.has(it.key);
    const native = !!itemAudio(it) && it.data.level <= level + 1;
    if (it.kind === 'p' && (learned || native)) pool.set(it.key, it);
    if (it.kind === 'w' && native && it.data.term.length > 3) pool.set(it.key, it);
  }
  let lines = [...pool.values()];
  if (lines.length < 2) {
    lines = [...lines, ...prog.introduced.filter((k) => k.includes(':w:')).map((k) => idx.items.get(k)!).filter(Boolean)];
  }
  const src = (it: Item) => soundSource(sayOpts(lang, it));
  lines = lines.filter((it) => src(it) !== 'none');
  // Shadowing trains melody, so whole phrases beat single words; real voices beat synthetic ones.
  const DAY = 86400000;
  const pitchFocus = lang === 'ja' && focus(lang).tones;
  const score = (it: Item) =>
    (seen[it.key] ?? 0) -
    (src(it) === 'native' || src(it) === 'bank' ? 3 * DAY : 0) -
    (it.kind === 'p' && !pitchFocus ? 2 * DAY : 0) -
    (pitchFocus && it.kind === 'w' && pitchOf(it.data.id) !== undefined ? 4 * DAY : 0);
  if (pitchFocus) {
    // Pitch accent felt hard: add learned words that have pitch marks.
    for (const k of prog.introduced) {
      const w = idx.items.get(k);
      if (w && w.kind === 'w' && pitchOf(w.data.id) !== undefined && !lines.includes(w)) lines.push(w);
    }
  }
  return lines.sort((a, b) => score(a) - score(b));
}

function ShadowStep({ lang, onStats, onDone }: StepProps) {
  const f = useState(() => focus(lang))[0];
  const lines = useMemo(() => shadowLines(lang).slice(0, f.listen ? 4 : 3), [lang, f.listen]);
  const [tones, setTones] = useState(lang === 'ig' && f.tones);
  const [li, setLi] = useState(0);
  const [ph, setPh] = useState(0);
  const [looping, setLooping] = useState(false);
  // Igbo: one real recording a day first, heard for the gist, then the words, then shadowed.
  const [lab, setLab] = useState(() => (lang === 'ig' ? dailyListenTask(indexPack('ig').pack.units[Math.min(getState().progress.ig.unit, indexPack('ig').pack.units.length - 1)]?.level ?? 1) : undefined));
  useEffect(() => () => cancelSequences(), []);
  if (lab)
    return (
      <ListenTaskView
        task={lab}
        embedded
        onBack={() => {
          onStats({ xp: 20 });
          setLab(undefined);
        }}
      />
    );
  if (tones)
    return (
      <div className="shadow">
        <h3>Tone ear round</h3>
        <div className="hint">You said tones felt hard, so here are a few akwa words first. Cloth, bed or crying?</div>
        <AkwaGame rounds={4} onDone={(r) => (onStats({ xp: r * 5, correct: r, total: 4 }), setTones(false))} />
      </div>
    );
  if (!lines.length) return <Empty text="Learn a few phrases first, then we’ll shadow them." onDone={onDone} />;
  if (li >= lines.length) return <Empty text="Great shadowing. Your mouth is learning the music of the language." onDone={onDone} mood="cheer" />;
  const it = lines[li];
  const so = sayOpts(lang, it);
  const loop3 = async () => {
    if (looping) return;
    setLooping(true);
    await playSequence([() => say(so), () => wait(1500), () => say(so), () => wait(1500), () => say(so)]);
    setLooping(false);
  };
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
          <>
            <TText lang={lang} text={itemText(it)} romaji={romajiOf(it)} meaning={itemMeaning(it)} size="lg" center />
            {lang === 'ja' && it.kind === 'w' && pitchOf(it.data.id) !== undefined && (it.data.reading || /^[\u3040-\u30ffー]+$/.test(it.data.term)) && (
              <PitchLine reading={it.data.reading ?? it.data.term} accent={pitchOf(it.data.id)!} />
            )}
          </>
        )}
        <SpeakBtn opts={so} auto size="lg" />
        {ph === 2 && (
          <Btn kind="soft" disabled={looping} onClick={loop3}>
            <Repeat size={18} /> {looping ? 'Speak along now…' : 'Play 3 times with gaps'}
          </Btn>
        )}
        {ph === 3 && <RecordCompare model={so} />}
        <Btn
          big
          onClick={() => {
            cancelSequences();
            setLooping(false);
            if (ph < 3) setPh(ph + 1);
            else {
              onStats({ xp: 10 });
              try {
                localStorage.setItem(SHKEY, JSON.stringify({ ...shadowedAt(), [it.key]: Date.now() }));
              } catch {
                /* ignore */
              }
              setPh(0);
              setLi(li + 1);
            }
          }}
        >
          {ph < 3 ? 'Next →' : li < lines.length - 1 ? 'Next line →' : <>Done <Check size={18} /></>}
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
    if (d && !prog.doneDialogues.includes(d)) return { d: idx.dialogues.get(d), replay: false };
  }
  // all current ones done: replay the least recently done at or below your level
  const level = units[Math.min(prog.unit, units.length - 1)]?.level ?? 1;
  const ld = lastDone();
  const done = idx.pack.dialogues.filter((d) => prog.doneDialogues.includes(d.id) && d.level <= level).sort((a, b) => (ld[a.id] ?? 0) - (ld[b.id] ?? 0));
  if (done.length) return { d: done[0], replay: true };
  // Nothing done yet (unit 1 has no chat): the easiest new chat, with options shown, never as a "replay".
  const fresh = [...idx.pack.dialogues].filter((d) => !prog.doneDialogues.includes(d.id)).sort((a, b) => a.level - b.level);
  return { d: fresh[0] ?? idx.pack.dialogues[0], replay: false };
}

function ChatStep({ lang, onStats, onDone }: StepProps) {
  const [{ d, replay }] = useState(() => pickDialogue(lang));
  const [f] = useState(() => focus(lang));
  if (!d) return <Empty text="No chat here yet." onDone={onDone} />;
  return (
    <>
      {replay && <div className="hint center">Replay: this time try saying each reply before you see the options.</div>}
      <ChatPlayer
        lang={lang}
        dialogue={d}
        speakFirst={replay || (f.speak && getState().progress[lang].doneDialogues.length > 0)}
        onDone={(sc) => {
          onStats({ xp: 20 + sc.right * 5, correct: sc.right, total: sc.tries });
          markDone(d.id);
          setState((s) => {
            if (!s.progress[lang].doneDialogues.includes(d.id)) s.progress[lang].doneDialogues.push(d.id);
          });
          syncUnit(lang);
          onDone();
        }}
      />
    </>
  );
}

// ---------- Story / reading ----------

// Narrow listening: a new Igbo story is heard on three different days before the rotation moves on.
const PKEY = 'relingo.storyPlays';
const storyPlays = (): Record<string, { n: number; day: string }> => {
  try {
    return JSON.parse(localStorage.getItem(PKEY) ?? '{}');
  } catch {
    return {};
  }
};
function notePlay(id: string) {
  const p = storyPlays();
  const cur = p[id];
  if (cur?.day === today()) return;
  p[id] = { n: Math.min(3, (cur?.n ?? 0) + 1), day: today() };
  try {
    localStorage.setItem(PKEY, JSON.stringify(p));
  } catch {
    /* ignore */
  }
}

function pickStoryOrReading(lang: LangId): { kind: 'story'; id: string; replay?: number } | { kind: 'reading'; id: string } | null {
  const idx = indexPack(lang);
  const prog = getState().progress[lang];
  const units = idx.pack.units;

  for (let u = 0; u <= prog.unit && u < units.length; u++) {
    const un = units[u];
    if (un.story && !prog.doneStories.includes(un.story)) return { kind: 'story', id: un.story };
    // A Japanese reading waits until you know at least half its kana; romaji help covers the rest.
    const tooHard = (id: string) => lang === 'ja' && kanaShare(idx.readings.get(id)?.text ?? '') < 0.5;
    if (un.reading && !prog.doneReadings.includes(un.reading) && !tooHard(un.reading)) return { kind: 'reading', id: un.reading };
  }
  if (lang === 'ig') {
    const plays = storyPlays();
    const again = prog.doneStories.find((id) => idx.stories.has(id) && (plays[id]?.n ?? 0) >= 1 && plays[id].n < 3 && plays[id].day !== today());
    if (again) return { kind: 'story', id: again, replay: plays[again].n + 1 };
  }
  const level = units[Math.min(prog.unit, units.length - 1)]?.level ?? 1;
  const ld = lastDone();
  const pool = [
    ...idx.pack.stories.filter((s) => s.level <= level).map((s) => ({ kind: 'story' as const, id: s.id })),
    ...idx.pack.readings.filter((r) => r.level <= Math.ceil(level / 2) && (lang !== 'ja' || kanaShare(r.text) >= 0.5)).map((r) => ({ kind: 'reading' as const, id: r.id })),
  ].sort((a, b) => (ld[a.id] ?? 0) - (ld[b.id] ?? 0) + (lang === 'ja' || focus(lang).reading ? (a.kind === 'reading' ? -2 * 86400000 : 0) - (b.kind === 'reading' ? -2 * 86400000 : 0) : 0));
  return pool[0] ?? (idx.pack.stories[0] ? { kind: 'story', id: idx.pack.stories[0].id } : null);
}

function StoryStep({ lang, onStats, onDone }: StepProps) {
  const idx = indexPack(lang);
  const [pick] = useState(() => pickStoryOrReading(lang));
  if (!pick) return <Empty text="No story yet." onDone={onDone} />;
  const finish = (right: number, total: number) => {
    onStats({ xp: 15 + right * 5, correct: right, total });
    markDone(pick.id);
    if (pick.kind === 'story') notePlay(pick.id);
    setState((s) => {
      const p = s.progress[lang];
      if (pick.kind === 'story' && !p.doneStories.includes(pick.id)) p.doneStories.push(pick.id);
      if (pick.kind === 'reading' && !p.doneReadings.includes(pick.id)) p.doneReadings.push(pick.id);
    });
    syncUnit(lang);
    onDone();
  };
  const listenNo = pick.kind === 'story' ? pick.replay : undefined;
  if (pick.kind === 'story')
    return (
      <>
        {listenNo && (
          <div className="hint center">Listen {listenNo} of 3. You’ve heard this story before: see how much you catch before showing the words.</div>
        )}
        <StoryPlayer lang={lang} story={idx.stories.get(pick.id)!} onDone={finish} />
      </>
    );
  return <ReadingPlayer lang={lang} reading={idx.readings.get(pick.id)!} onDone={finish} />;
}

// ---------- Check-in ----------

const MOODS = [
  { v: 1, t: 'Rough' },
  { v: 2, t: 'Meh' },
  { v: 3, t: 'OK' },
  { v: 4, t: 'Good' },
  { v: 5, t: 'Great' },
];
const HARD: Record<LangId, string[]> = {
  ig: ['Hearing it', 'Speaking', 'Remembering words', 'Tones / pitch', 'Reading', 'Grammar', 'Nothing!'],
  ja: ['Hearing it', 'Speaking', 'Remembering words', 'Reading', 'Kanji', 'Pitch accent', 'Grammar', 'Nothing!'],
};

function CheckinStep({ lang, stats, minutes, alreadyLogged, onExit, onSaved }: { lang: LangId; stats: Stats; minutes: number; alreadyLogged: number; onExit: () => void; onSaved: () => void }) {
  const [mood, setMood] = useState(0);
  const [hard, setHard] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [saved, setSaved] = useState(false);
  const fired = useRef(false);
  const [streakBefore] = useState(() => liveStreak(getState()));
  const acc = stats.total ? Math.round((stats.correct / stats.total) * 100) : 100;

  const save = () => {
    if (saved) return;
    logStudy(Math.max(0, minutes - alreadyLogged), stats.xp + 25);
    onSaved();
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
      if (!getState().settings.reduceMotion) confetti({ particleCount: 140, spread: 80, origin: { y: 0.6 }, colors: ['#ffd84d', '#ff8a3d', '#7b4dff', '#4de1ff', '#7bf1a8'], disableForReducedMotion: true });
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
              <Flame size={22} className="ic-fire" /> {s.streak}
            </motion.b>
            <small>day streak{s.streak > streakBefore ? ' ↑' : ''}</small>
          </div>
        </div>
        <div className="hint">
          {stats.learned} new · {stats.total} answers · {minutes} min
        </div>
        {hard.length > 0 && !hard.includes('Nothing!') && <div className="note">Next time I’ll lean on: {hard.join(', ').toLowerCase()}. Try the Practice tab for extra drills.</div>}
        <Btn big kind="gold" onClick={onExit}>
          <Home size={18} /> Back home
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
            <MoodFace v={m.v} size={42} />
            <small>{m.t}</small>
          </motion.button>
        ))}
      </div>
      <h3>What felt hard?</h3>
      <div className="chips">
        {HARD[lang].map((h) => (
          <button key={h} className={`chip ${hard.includes(h) ? 'on' : ''}`} onClick={() => setHard(hard.includes(h) ? hard.filter((x) => x !== h) : [...hard, h])}>
            {h}
          </button>
        ))}
      </div>
      <textarea placeholder="A note for future you (optional): a word you keep mixing up, something you heard today…" value={note} onChange={(e) => setNote(e.target.value)} />
      <Btn big kind="good" disabled={!mood} onClick={save}>
        Save check-in <Check size={18} />
      </Btn>
    </div>
  );
}

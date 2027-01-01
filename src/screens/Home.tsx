import { motion } from 'motion/react';
import { useState } from 'react';
import type { LangId } from '../content/types';
import { Mascot } from '../components/Mascot';
import { Bar, Btn, Card } from '../components/ui';
import { PACKS, indexPack } from '../lib/packs';
import { dueKeys, knownCount } from '../lib/srs';
import { liveStreak, setState, today, useStore, type HintMode } from '../lib/store';
import { sfx } from '../lib/sfx';
import { ArrowRight, BookOpen, Flag, Flame, Footprints, Headphones, Languages, Mic, Music, PenLine, Play, Sparkles, Star, Target } from '../components/Icon';
import { hasResumable } from './Session';
import { bankKeys, refreshBankKeys } from '../lib/db';
import { applyUpdate, onUpdate, updateReady } from '../lib/install';
import { useEffect } from 'react';

export function Onboarding() {
  const [step, setStep] = useState(0);
  const [lang, setLang] = useState<LangId>('ig');
  const [name, setName] = useState('');
  const [hint, setHint] = useState<HintMode>('en');
  return (
    <div className="screen onboarding">
      {step === 0 && (
        <motion.div className="center-col" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <Mascot mood="cheer" size={150} />
          <h1 className="logo">
            Re:<span>Lingo</span>
          </h1>
          <p className="lead">Fifteen bouncy minutes a day. Listen, shadow, chat and read your way into a new language. Works offline.</p>
          <input className="input" placeholder="What should I call you?" value={name} onChange={(e) => setName(e.target.value)} />
          <Btn big onClick={() => setStep(1)}>
            Let’s go →
          </Btn>
        </motion.div>
      )}
      {step === 1 && (
        <motion.div className="center-col" initial={{ x: 60, opacity: 0 }} animate={{ x: 0, opacity: 1 }}>
          <Mascot mood="wow" size={100} />
          <h2>Which language first?</h2>
          <p className="hint">You can switch any time; progress is kept for each.</p>
          <div className="lang-pick">
            {(['ig', 'ja'] as LangId[]).map((l) => (
              <motion.button key={l} className={`lang-card ${lang === l ? 'on' : ''}`} whileHover={{ y: -6, rotate: l === 'ig' ? -2 : 2 }} whileTap={{ scale: 0.94 }} onClick={() => (sfx.pop(), setLang(l))}>
                <span className="flag">
                  <Flag lang={l} size={44} />
                </span>
                <b>{PACKS[l].name}</b>
                <span className={`lang-${l}`} lang={l}>{PACKS[l].native}</span>
                <small>{l === 'ig' ? 'Ear-first: native recordings, tones, chats' : 'Kana → kanji → real reading, with voice'}</small>
              </motion.button>
            ))}
          </div>
          <Btn big onClick={() => setStep(2)}>
            Next →
          </Btn>
        </motion.div>
      )}
      {step === 2 && (
        <motion.div className="center-col" initial={{ x: 60, opacity: 0 }} animate={{ x: 0, opacity: 1 }}>
          <Mascot mood="think" size={100} />
          <h2>How much English do you want?</h2>
          <div className="stack">
            {(
              [
                ['en', 'English hints', 'Meanings shown under everything. Best to start.'],
                ['mix', 'Mixed', 'Meanings shown small and faded, so your eyes go to the target language first.'],
                ['target', 'Immersion', 'Meanings hidden until you tap. Instructions in the target language.'],
              ] as [HintMode, string, string][]
            ).map(([v, t, d]) => (
              <Card key={v} className={hint === v ? 'on' : ''} onClick={() => setHint(v)}>
                <b>{t}</b>
                <div className="hint">{d}</div>
              </Card>
            ))}
          </div>
          <Btn
            big
            kind="gold"
            onClick={() => {
              sfx.level();
              setState((s) => {
                s.onboarded = true;
                s.lang = lang;
                s.name = name.trim();
                s.settings.hintMode = hint;
              });
            }}
          >
            Start learning <ArrowRight size={20} />
          </Btn>
        </motion.div>
      )}
    </div>
  );
}

export function Home({ go }: { go: (screen: string) => void }) {
  // Recordings load from IndexedDB, so the Voice Bank suggestion waits until the count is known.
  const [igRecorded, setIgRecorded] = useState<number | null>(null);
  useEffect(() => {
    let alive = true;
    refreshBankKeys().then(() => alive && setIgRecorded([...bankKeys].filter((k) => k.startsWith('ig:')).length));
    return () => {
      alive = false;
    };
  }, []);
  const [nudgeOff, setNudgeOff] = useState(() => {
    try {
      return !!localStorage.getItem('relingo.bankNudge');
    } catch {
      return true;
    }
  });
  const hideNudge = () => {
    setNudgeOff(true);
    try {
      localStorage.setItem('relingo.bankNudge', '1');
    } catch {
      /* ignore */
    }
  };
  const s = useStore((x) => x);
  const lang = s.lang;
  const pack = PACKS[lang];
  const idx = indexPack(lang);
  const prog = s.progress[lang];
  const unit = pack.units[prog.unit];
  const unitKeys = unit ? idx.unitItems.get(unit.id) ?? [] : [];
  const unitDone = unitKeys.filter((k) => prog.introduced.includes(k)).length;
  const due = dueKeys(lang).length;
  const streak = liveStreak(s);
  const todayMin = s.minutesByDate[today()] ?? 0;
  const goalFrac = Math.min(1, todayMin / s.settings.dailyGoalMin);
  const hour = new Date().getHours();
  const hello = lang === 'ig' ? (hour < 12 ? 'Ụtụtụ ọma' : hour < 17 ? 'Ehihie ọma' : 'Mgbede ọma') : hour < 11 ? 'おはよう' : hour < 18 ? 'こんにちは' : 'こんばんは';
  const mood = todayMin >= s.settings.dailyGoalMin ? 'cheer' : streak === 0 && s.lastStudyDate ? 'sad' : hour >= 22 ? 'sleepy' : 'happy';

  // last 7 days
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const k = today(d);
    return { k, min: s.minutesByDate[k] ?? 0, day: d.toLocaleDateString(undefined, { weekday: 'narrow' }) };
  });

  return (
    <div className="screen home">
      <UpdateBanner />
      <div className="home-top">
        <div className="lang-switch">
          {(['ig', 'ja'] as LangId[]).map((l) => (
            <motion.button
              key={l}
              className={`ls ${lang === l ? 'on' : ''}`}
              whileTap={{ scale: 0.9 }}
              onClick={() => {
                sfx.pop();
                setState((x) => {
                  x.lang = l;
                });
              }}
            >
              <Flag lang={l} size={18} /> {PACKS[l].name}
            </motion.button>
          ))}
        </div>
        <div className="streak" title="Day streak">
          <Flame size={22} className="ic-fire" /> <b>{streak}</b>
        </div>
        <div className="xp" title="Total XP">
          <Star size={20} className="ic-star" /> <b>{s.xp}</b>
        </div>
      </div>

      <div className="hero">
        <Mascot mood={mood} size={130} />
        <div className="hero-text">
          <div className={`hello lang-${lang}`} lang={lang}>
            {hello}
            {s.name ? `, ${s.name}` : ''}!
          </div>
          <div className="hint">
            {todayMin >= s.settings.dailyGoalMin
              ? 'Daily goal done. Anything more is a bonus!'
              : streak > 0
                ? `Keep your ${streak}-day streak going.`
                : 'One session today starts your streak.'}
          </div>
          <div className="goal-ring">
            <Bar value={goalFrac} color="linear-gradient(90deg,#ffd84d,#ff8a3d)" />
            <small>
              {todayMin} / {s.settings.dailyGoalMin} min today
            </small>
          </div>
        </div>
      </div>

      <motion.button className="start-btn" whileHover={{ scale: 1.03, y: -3 }} whileTap={{ scale: 0.95 }} animate={{ boxShadow: ['0 10px 0 #4b2bb8, 0 0 0 0 rgba(255,216,77,.6)', '0 10px 0 #4b2bb8, 0 0 0 16px rgba(255,216,77,0)'] }} transition={{ boxShadow: { repeat: Infinity, duration: 1.8 } }} onClick={() => (sfx.pop(), go('session'))}>
        <span className="start-play">
          <Play size={28} fill="currentColor" />
        </span>
        <span>
          <b>{hasResumable(lang) ? 'Resume today’s session' : `Start ${s.settings.sessionMinutes}-minute session`}</b>
          <small>
            {due} to review · {unit ? `Unit ${prog.unit + 1}: ${unit.title}` : 'Course complete! Sessions now review and replay'}
          </small>
        </span>
      </motion.button>

      {lang === 'ig' && prog.introduced.length >= 10 && igRecorded !== null && igRecorded < 5 && !nudgeOff && (
        <Card className="nudge-card">
          <div className="row gap">
            <span className="ic-tile small">
              <Mic size={20} />
            </span>
            <div className="grow">
              <b>Know someone who speaks Igbo?</b>
              <div className="hint">Most Igbo lines use a rough robot voice. Ten minutes of a real speaker reading your lines in the Voice Bank makes every lesson sound right, with real tones.</div>
            </div>
          </div>
          <div className="row gap">
            <Btn kind="gold" onClick={() => (hideNudge(), go('voicebank'))}>
              <Mic size={16} /> Open Voice Bank
            </Btn>
            <Btn kind="ghost" onClick={hideNudge}>
              Not now
            </Btn>
          </div>
        </Card>
      )}

      {unit && (
        <Card className="unit-card">
          <div className="row between">
            <b>
              Unit {prog.unit + 1} of {pack.units.length}
            </b>
            <span className="pill">Level {unit.level}</span>
          </div>
          <div className="unit-title">{unit.title}</div>
          <div className="goal">
            <Target size={16} /> {unit.goal}
          </div>
          <Bar value={unitKeys.length ? unitDone / unitKeys.length : 0} color="#7bf1a8" />
          <small className="hint">
            {unitDone} / {unitKeys.length} items met · {knownCount(lang)} items known well
          </small>
          {unitDone >= unitKeys.length && (
            <small className="hint">
              {unit.dialogue && !prog.doneDialogues.includes(unit.dialogue)
                ? 'All items met. Finish this unit’s chat to move on.'
                : unit.story && !prog.doneStories.includes(unit.story) && !(unit.reading && prog.doneReadings.includes(unit.reading))
                  ? `All items met. Finish this unit’s ${lang === 'ja' ? 'reading' : 'story'} to move on.`
                  : ''}
            </small>
          )}
        </Card>
      )}

      <div className="week">
        {week.map((d) => (
          <div key={d.k} className={`wd ${d.min >= s.settings.dailyGoalMin ? 'full' : d.min > 0 ? 'some' : ''} ${d.k === today() ? 'today' : ''}`}>
            <motion.div className="wd-bar" initial={{ height: 0 }} animate={{ height: `${Math.min(100, (d.min / s.settings.dailyGoalMin) * 100)}%` }} />
            <small>{d.day}</small>
          </div>
        ))}
      </div>

      <div className="quick-grid">
        {((lang === 'ig'
          ? [
              ['audiolesson', Footprints, 'Audio lesson'],
              ['listening', Headphones, 'Listening'],
              ['tones', Music, 'Tone lab'],
              ['voicebank', Mic, 'Voice Bank'],
            ]
          : [
              ['audiolesson', Footprints, 'Audio lesson'],
              ['kana', Languages, 'Kana'],
              ['kanji', PenLine, 'Kanji'],
              ['readings', BookOpen, 'Reading'],
            ]
        ) as [string, typeof Mic, string][]).map(([id, Ic, t]) => (
          <Card key={id} className="quick" onClick={() => go(id)}>
            <span className="ic-tile">
              <Ic size={28} />
            </span>
            <b>{t}</b>
          </Card>
        ))}
      </div>
    </div>
  );
}

function UpdateBanner() {
  const [ready, setReady] = useState(updateReady());
  useEffect(() => onUpdate(() => setReady(updateReady())), []);
  if (!ready) return null;
  return (
    <motion.div className="timeup" initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
      <Sparkles size={18} /> A new version of Re:Lingo is ready.
      <Btn kind="gold" onClick={() => applyUpdate()}>
        Update
      </Btn>
    </motion.div>
  );
}

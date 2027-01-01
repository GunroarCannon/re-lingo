import { motion } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { LangId } from '../content/types';
import { igListening, type ListenTask } from '../content/ig/listening';
import { Mascot } from '../components/Mascot';
import { sayOpts } from '../components/Quiz';
import { Btn, Card, Header, RecordCompare, shuffle, SpeakBtn, TText } from '../components/ui';
import { Check, CheckCircle2, Ear, Headphones, Mic, Pause, Play, Snail, Volume2 } from '../components/Icon';
import { playClip, say, sayEnglish, soundSource, stopAll } from '../lib/audio';
import { indexPack, itemMeaning, itemText, PACKS, type Item } from '../lib/packs';
import { sfx } from '../lib/sfx';
import { getState, logStudy } from '../lib/store';

// ---------- Igbo listening lab ----------

const LDKEY = 'relingo.listenDone';
const LAKEY = 'relingo.listenAt';
function markListened(audio: string) {
  try {
    const d = JSON.parse(localStorage.getItem(LDKEY) ?? '[]') as string[];
    if (!d.includes(audio)) localStorage.setItem(LDKEY, JSON.stringify([...d, audio]));
    const at = JSON.parse(localStorage.getItem(LAKEY) ?? '{}') as Record<string, number>;
    localStorage.setItem(LAKEY, JSON.stringify({ ...at, [audio]: Date.now() }));
  } catch {
    /* ignore */
  }
}
/** Today's native listening task for a session: new ones at your level first, then the least recently heard. */
export function dailyListenTask(level: number): ListenTask | undefined {
  try {
    const done = JSON.parse(localStorage.getItem(LDKEY) ?? '[]') as string[];
    const at = JSON.parse(localStorage.getItem(LAKEY) ?? '{}') as Record<string, number>;
    const pool = igListening.filter((t) => t.level <= level + 1);
    const fresh = pool.filter((t) => !done.includes(t.audio)).sort((a, b) => a.level - b.level);
    if (fresh.length) return fresh[0];
    // All clips at your level are heard: stretch one level up before replaying old ones.
    const stretch = igListening.filter((t) => t.level === level + 2 && !done.includes(t.audio));
    if (stretch.length) return stretch[0];
    return [...pool].sort((a, b) => (at[a.audio] ?? 0) - (at[b.audio] ?? 0))[0];
  } catch {
    return igListening[0];
  }
}

export function ListeningLab({ onBack }: { onBack: () => void }) {
  const [open, setOpen] = useState<ListenTask | null>(null);
  const done = useMemo(() => JSON.parse(localStorage.getItem('relingo.listenDone') ?? '[]') as string[], [open]);
  if (open) return <ListenTaskView task={open} onBack={() => setOpen(null)} />;
  return (
    <div className="screen">
      <Header title="Listening lab" onBack={onBack} />
      <div className="hint">Real recordings from a native speaker. Listen for the gist first, then the words, then shadow.</div>
      <div className="stack">
        {igListening.map((t) => (
          <Card key={t.audio} className="list-row" onClick={() => setOpen(t)}>
            <span className="ic-tile"><Headphones size={24} /></span>
            <div className="grow">
              <b>{t.title}</b>
            </div>
            <span className="pill">{done.includes(t.audio) ? <Check size={14} /> : `L${t.level}`}</span>
          </Card>
        ))}
      </div>
      <div className="credit">Recordings: Chizoba Obasi, CC BY 4.0.</div>
    </div>
  );
}

export function ListenTaskView({ task, onBack, embedded }: { task: ListenTask; onBack: () => void; embedded?: boolean }) {
  const clip = PACKS.ig.audio[task.audio];
  const [stage, setStage] = useState<0 | 1 | 2>(0);
  const [gist, setGist] = useState<number | null>(null);
  const [plays, setPlays] = useState(0);
  const chips = useMemo(() => shuffle([...task.heard.map((w) => ({ w, in: true })), ...task.notHeard.map((w) => ({ w, in: false }))]), [task]);
  // Show the gist options in a fresh order, so the right one isn't always on top.
  const gistOrder = useMemo(() => shuffle(task.gist.options.map((_, i) => i)), [task]);
  const [tapped, setTapped] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const play = async (rate = 1) => {
    setPlays((p) => p + 1);
    await playClip(clip, rate);
  };
  useEffect(() => () => stopAll(), []);
  const right = chips.filter((c) => c.in === tapped.includes(c.w)).length;
  return (
    <div className={embedded ? 'listen-embedded' : 'screen'}>
      {embedded ? <h3>{task.title}</h3> : <Header title={task.title} onBack={onBack} />}
      <div className="dots">
        {[0, 1, 2].map((i) => (
          <span key={i} className={i === stage ? 'on' : i < stage ? 'done' : ''} />
        ))}
      </div>
      <div className="center-col">
        <Mascot mood={stage === 2 ? 'cheer' : 'think'} size={70} talk />
        <div className="row gap">
          <Btn big kind="gold" onClick={() => play()}>
            <Volume2 size={18} /> Play
          </Btn>
          <Btn kind="soft" onClick={() => play(0.75)}>
            <Snail size={18} /> Slower
          </Btn>
        </div>
        <small className="hint">Played {plays}×. Two or three listens is normal.</small>
      </div>
      {stage === 0 && (
        <Card>
          <b>1. The gist</b>
          <p>{task.gist.q}</p>
          <div className="opts">
            {gistOrder.map((i) => [task.gist.options[i], i] as const).map(([o, i]) => (
              <button
                key={o}
                className={`opt ${gist === null ? '' : i === task.gist.answer ? 'right' : gist === i ? 'wrong' : 'dim'}`}
                onClick={() => {
                  if (gist !== null) return;
                  setGist(i);
                  if (i === task.gist.answer) sfx.good();
                  else sfx.bad();
                }}
              >
                <span className="opt-label">{o}</span>
              </button>
            ))}
          </div>
          {gist !== null && (
            <Btn big onClick={() => setStage(1)}>
              Next: catch the words →
            </Btn>
          )}
        </Card>
      )}
      {stage === 1 && (
        <Card>
          <b>2. Tap every word you hear</b>
          <div className="chips">
            {chips.map((c) => (
              <button
                key={c.w}
                className={`chip lang-ig ${tapped.includes(c.w) ? 'on' : ''} ${checked ? (c.in ? 'was-in' : 'was-out') : ''}`}
                onClick={() => !checked && setTapped(tapped.includes(c.w) ? tapped.filter((x) => x !== c.w) : [...tapped, c.w])}
              >
                {c.w}
              </button>
            ))}
          </div>
          {!checked ? (
            <Btn big onClick={() => (setChecked(true), right === chips.length ? sfx.good() : sfx.pop())}>
              Check
            </Btn>
          ) : (
            <>
              <div className="hint">
                {right} of {chips.length} right. Green words were in the clip.
              </div>
              <Btn big onClick={() => setStage(2)}>
                Next: read and shadow →
              </Btn>
            </>
          )}
        </Card>
      )}
      {stage === 2 && (
        <Card>
          <b>3. Read along, then shadow it</b>
          <TText lang="ig" text={clip.text} meaning={task.translation} size="md" forceMeaning />
          <RecordCompare model={{ lang: 'ig', text: clip.text, audio: task.audio }} />
          <Btn
            big
            kind="good"
            onClick={() => {
              markListened(task.audio);
              onBack();
            }}
          >
            Done <Check size={18} />
          </Btn>
        </Card>
      )}
    </div>
  );
}

// ---------- Hands-free audio lesson ----------

/** Lines for the audio lesson: what you've learned, plus the current unit, all with sound. */
function lessonItems(lang: LangId): Item[] {
  const idx = indexPack(lang);
  const prog = getState().progress[lang];
  const unit = idx.pack.units[Math.min(prog.unit, idx.pack.units.length - 1)];
  const intro = prog.introduced.map((k) => idx.items.get(k)).filter(Boolean) as Item[];
  const current = (idx.unitItems.get(unit?.id ?? '') ?? []).map((k) => idx.items.get(k)!).filter(Boolean);
  const pool = [...intro.slice(-20), ...current].filter((it, i, a) => (it.kind === 'w' || it.kind === 'p') && a.indexOf(it) === i);
  const playable = pool.filter((it) => soundSource(sayOpts(lang, it)) !== 'none');
  // phrases first, real voices first
  return shuffle(playable)
    .sort((a, b) => Number(b.kind === 'p') - Number(a.kind === 'p'))
    .slice(0, 12);
}

const wait = (ms: number, alive: () => boolean) =>
  new Promise<void>((r) => {
    const t0 = Date.now();
    const tick = () => (!alive() || Date.now() - t0 >= ms ? r() : setTimeout(tick, 100));
    tick();
  });

/** "how? / hi, how is it? (casual)" -> "how?": one plain sense, read aloud. */
const cleanGloss = (m: string) => m.split(/\s*[/;]\s*/)[0].replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();

export function AudioLesson({ lang, onBack }: { lang: LangId; onBack: () => void }) {
  const [items] = useState(() => lessonItems(lang));
  const [i, setI] = useState(0);
  const [phase, setPhase] = useState<'idle' | 'prompt' | 'you' | 'answer' | 'again' | 'done'>('idle');
  const [showText, setShowText] = useState(false);
  const [gap, setGap] = useState(4);
  const run = useRef(0);
  const active = useRef(0); // ms spent playing, pauses not counted
  const lock = useRef<{ release: () => Promise<void> } | null>(null);
  const releaseLock = () => {
    lock.current?.release().catch(() => {});
    lock.current = null;
  };
  useEffect(
    () => () => {
      run.current++;
      stopAll();
      releaseLock();
    },
    [],
  );

  const start = async (from = i) => {
    const me = ++run.current;
    const alive = () => run.current === me;
    if (from === 0) active.current = 0;
    const t0 = Date.now();
    // Keep the screen awake so the lesson doesn't stall when the phone would lock.
    try {
      const wl = (navigator as unknown as { wakeLock?: { request: (t: 'screen') => Promise<{ release: () => Promise<void> }> } }).wakeLock;
      if (wl && !lock.current) lock.current = await wl.request('screen');
    } catch {
      /* not allowed here: the lesson still runs while the screen is on */
    }
    if (!alive()) return releaseLock(); // paused while the lock was being granted
    for (let k = from; k < items.length && alive(); k++) {
      const it = items[k];
      setI(k);
      setPhase('prompt');
      await sayEnglish(`How do you say: ${cleanGloss(itemMeaning(it))}`);
      if (!alive()) return;
      setPhase('you');
      sfx.tick();
      await wait(gap * 1000 + Math.min(3000, itemText(it).length * 60), alive);
      if (!alive()) return;
      setPhase('answer');
      await say(sayOpts(lang, it));
      await wait(1200, alive);
      if (!alive()) return;
      setPhase('again');
      await say({ ...sayOpts(lang, it), rate: getState().settings.speechRate * 0.8 });
      await wait(1500, alive);
    }
    if (alive()) {
      active.current += Date.now() - t0;
      setPhase('done');
      sfx.level();
      releaseLock();
      const m = Math.round(active.current / 60000);
      if (m > 0) logStudy(m, items.length * 3);
      active.current = 0;
    } else active.current += Date.now() - t0;
  };
  const pause = () => {
    run.current++;
    stopAll();
    releaseLock();
    setPhase('idle');
  };

  const it = items[i];
  if (!items.length)
    return (
      <div className="screen">
        <Header title="Audio lesson" onBack={onBack} />
        <div className="empty">
          <Mascot mood="think" size={90} />
          <p>{lang === 'ig' ? 'Nothing with sound to practise yet. Do a session first, or turn on the robot voice for Igbo in Settings.' : 'Nothing with sound to practise yet. Do a session first. If it stays empty, add a Japanese voice in your device’s speech settings.'}</p>
        </div>
      </div>
    );
  return (
    <div className="screen">
      <Header title="Audio lesson" onBack={onBack} />
      <Card>
        <b>Hands-free speaking practice</b>
        <p className="hint">You hear the English, then you have a few seconds to say it out loud in {PACKS[lang].name} before the answer plays twice. Great for walks, cooking or the bus. Put the phone down and talk.</p>
        <label className="field">
          Thinking time: <b>{gap} s</b>
          <input type="range" min={2} max={8} value={gap} onChange={(e) => setGap(+e.target.value)} />
        </label>
      </Card>
      <div className="center-col">
        <motion.div animate={phase === 'you' ? { scale: [1, 1.08, 1] } : { scale: 1 }} transition={{ repeat: Infinity, duration: 1 }}>
          <Mascot mood={phase === 'you' ? 'wow' : phase === 'done' ? 'cheer' : 'happy'} size={120} talk={phase === 'answer' || phase === 'again'} />
        </motion.div>
        <div className="big-phase">
          {phase === 'idle' && 'Ready when you are'}
          {phase === 'prompt' && <><Ear size={22} /> Listen…</>}
          {phase === 'you' && <><Mic size={22} /> Your turn: say it!</>}
          {(phase === 'answer' || phase === 'again') && <><CheckCircle2 size={22} /> Here’s how it sounds</>}
          {phase === 'done' && 'Lesson complete!'}
        </div>
        {it && phase !== 'done' && (
          <>
            <div className="hint">
              {i + 1} / {items.length} · {itemMeaning(it)}
            </div>
            {(showText || phase === 'answer' || phase === 'again') && <TText lang={lang} text={itemText(it)} center />}
          </>
        )}
        <div className="row gap wrap center">
          {phase === 'idle' || phase === 'done' ? (
            <Btn big kind="gold" onClick={() => start(phase === 'done' ? 0 : i)}>
              <Play size={18} /> {phase === 'done' ? 'Again' : i > 0 ? 'Continue' : 'Start'}
            </Btn>
          ) : (
            <Btn big kind="soft" onClick={pause}>
              <Pause size={18} /> Pause
            </Btn>
          )}
          <Btn kind="ghost" onClick={() => setShowText(!showText)}>
            {showText ? 'Hide text' : 'Show text'}
          </Btn>
        </div>
        {it && phase === 'idle' && <SpeakBtn opts={sayOpts(lang, it)} size="sm" />}
      </div>
    </div>
  );
}

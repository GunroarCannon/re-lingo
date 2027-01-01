import { motion, AnimatePresence } from 'motion/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { LangId } from '../content/types';
import { spriteUrl } from '../lib/assets';
import { onVoices, say, soundSource, stopAll, type SayOpts, type SoundSource } from '../lib/audio';
import { createPortal } from 'react-dom';
import { ArrowLeft, Eye, Mic, Play, Repeat, Snail, Square, Volume2, VolumeX, X } from './Icon';
import { sfx } from '../lib/sfx';
import { navState } from '../lib/nav';
import { getState, useSettings } from '../lib/store';
import { strength } from '../lib/srs';
import { canRecord, startRecording, type Recorder } from '../lib/recorder';
import { cancelSequences, playBlob, playSequence, wait } from '../lib/audio';

// ---------- Sprite ----------

export function Sprite({
  emoji,
  size = 64,
  bounce = false,
  delay = 0,
  className = '',
}: {
  emoji?: string;
  size?: number;
  bounce?: boolean;
  delay?: number;
  className?: string;
}) {
  if (!emoji) return null;
  const url = spriteUrl(emoji);
  // Content still names pictures by emoji code; we only ever show the drawn picture, never the emoji character.
  if (!url) return null;
  const inner = <img src={url} width={size} height={size} alt="" draggable={false} loading="lazy" />;
  return (
    <motion.span
      className={`sprite ${className}`}
      style={{ width: size, height: size }}
      initial={{ scale: 0, rotate: -12 }}
      animate={bounce ? { scale: 1, rotate: 0, y: [0, -8, 0] } : { scale: 1, rotate: 0 }}
      transition={
        bounce
          ? { scale: { type: 'spring', stiffness: 380, damping: 14, delay }, rotate: { delay }, y: { repeat: Infinity, duration: 2.2, delay: delay + 0.4, ease: 'easeInOut' } }
          : { type: 'spring', stiffness: 380, damping: 14, delay }
      }
    >
      {inner}
    </motion.span>
  );
}

// ---------- Buttons ----------

export function Btn({
  children,
  onClick,
  kind = 'primary',
  disabled,
  big,
  className = '',
  title,
}: {
  children: ReactNode;
  onClick?: () => void;
  kind?: 'primary' | 'ghost' | 'good' | 'bad' | 'soft' | 'gold';
  disabled?: boolean;
  big?: boolean;
  className?: string;
  title?: string;
}) {
  return (
    <motion.button
      className={`btn btn-${kind} ${big ? 'btn-big' : ''} ${className}`}
      whileHover={disabled ? undefined : { scale: 1.04, y: -2 }}
      whileTap={disabled ? undefined : { scale: 0.92, y: 2 }}
      transition={{ type: 'spring', stiffness: 500, damping: 18 }}
      disabled={disabled}
      title={title}
      onClick={() => {
        if (disabled) return;
        sfx.tap();
        onClick?.();
      }}
    >
      {children}
    </motion.button>
  );
}

export function IconBtn({ children, onClick, label, active }: { children: ReactNode; onClick: () => void; label: string; active?: boolean }) {
  return (
    <motion.button
      className={`iconbtn ${active ? 'active' : ''}`}
      aria-label={label}
      title={label}
      whileTap={{ scale: 0.85 }}
      whileHover={{ scale: 1.1 }}
      onClick={() => {
        sfx.tap();
        onClick();
      }}
    >
      {children}
    </motion.button>
  );
}

// ---------- Target-language text with furigana / romaji / meaning ----------

type Seg = { t: string; r?: string };
const RUBY_RE = /([\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff々〆]+)\[([^\]]+)\]/g;

export function parseRuby(s: string): Seg[] {
  const out: Seg[] = [];
  let last = 0;
  for (const m of s.matchAll(RUBY_RE)) {
    if (m.index! > last) out.push({ t: s.slice(last, m.index) });
    out.push({ t: m[1], r: m[2] });
    last = m.index! + m[0].length;
  }
  if (last < s.length) out.push({ t: s.slice(last) });
  return out;
}

function kanjiKnown(lang: LangId, run: string) {
  return [...run].every((c) => strength(`${lang}:j:${c}`) > 0.55);
}

export function Ruby({ lang, text }: { lang: LangId; text: string }) {
  const { furigana } = useSettings();
  const segs = parseRuby(text);
  return (
    <>
      {segs.map((s, i) =>
        s.r && furigana !== 'off' && !(furigana === 'auto' && kanjiKnown(lang, s.t)) ? (
          <ruby key={i}>
            {s.t}
            <rt>{s.r}</rt>
          </ruby>
        ) : (
          <span key={i}>{s.t}</span>
        ),
      )}
    </>
  );
}

const SMALL_KANA = /[ゃゅょぁぃぅぇぉっャュョァィゥェォッー]/;
/** True when every kana in the text is one the learner reads well, so romaji can go. */
export function kanaKnown(text: string): boolean {
  const chars = [...text.replace(/\[[^\]]*\]/g, '')].filter((c) => /[\u3041-\u3096\u30a1-\u30fa]/.test(c) && !SMALL_KANA.test(c));
  return chars.length > 0 && chars.every((c) => strength(`ja:k:${c}`) > 0.5);
}

export function TText({
  lang,
  text,
  romaji,
  meaning,
  literal,
  size = 'md',
  forceMeaning,
  tapMeaning,
  center,
}: {
  lang: LangId;
  text: string;
  romaji?: string;
  meaning?: string;
  literal?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  forceMeaning?: boolean;
  /** Hide the English behind a tap, so the learner listens or reads first. */
  tapMeaning?: boolean;
  center?: boolean;
}) {
  const st = useSettings();
  const [reveal, setReveal] = useState(false);
  useEffect(() => setReveal(false), [text]);
  const hideMeaning = !forceMeaning && (st.hintMode === 'target' || tapMeaning) && !reveal;
  return (
    <div className={`ttext ttext-${size} ${center ? 'center' : ''}`}>
      <div className={`tt-main lang-${lang}`} lang={lang}>
        <Ruby lang={lang} text={text} />
      </div>
      {lang === 'ja' && romaji && (st.romaji === true || (st.romaji === 'auto' && !kanaKnown(text))) && <div className="tt-romaji">{romaji}</div>}
      {meaning &&
        (hideMeaning ? (
          <button className="tt-reveal" onClick={() => setReveal(true)}>
            <Eye size={14} /> meaning
          </button>
        ) : (
          <div className={`tt-meaning ${st.hintMode === 'mix' ? 'faint' : ''}`}>{meaning}</div>
        ))}
      {literal && !hideMeaning && st.hintMode !== 'target' && <div className="tt-literal">“{literal}”</div>}
    </div>
  );
}

// ---------- Speak button ----------

const SRC_LABEL: Record<SoundSource, string> = {
  native: 'native speaker',
  bank: 'your Voice Bank',
  tts: 'device voice',
  approx: 'robot voice (approximate, tones not exact)',
  none: 'no audio on this device',
};

export function SpeakBtn({
  opts,
  auto,
  size = 'md',
  label,
  onDone,
  slowToo = true,
}: {
  opts: SayOpts;
  auto?: boolean;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  onDone?: () => void;
  slowToo?: boolean;
}) {
  const [playing, setPlaying] = useState(false);
  const [, bump] = useState(0);
  useEffect(() => onVoices(() => bump((x) => x + 1)), []);
  const src = soundSource(opts);
  const run = async (slow = false) => {
    setPlaying(true);
    const rate = getState().settings.speechRate * (slow ? 0.65 : 1);
    await say({ ...opts, rate });
    setPlaying(false);
    onDone?.();
  };
  const key = opts.text + (opts.audio ?? '');
  useEffect(() => {
    if (auto) {
      const t = window.setTimeout(() => run(), 350);
      return () => {
        window.clearTimeout(t);
        stopAll();
      };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, auto]);
  return (
    <div className={`speak speak-${size}`}>
      <motion.button
        className={`speak-btn src-${src} ${playing ? 'playing' : ''}`}
        whileTap={{ scale: 0.85 }}
        whileHover={{ scale: 1.08 }}
        animate={playing ? { scale: [1, 1.12, 1] } : { scale: 1 }}
        transition={playing ? { repeat: Infinity, duration: 0.6 } : undefined}
        onClick={() => (cancelSequences(), run())}
        title={`Play (${SRC_LABEL[src]})`}
        aria-label={`Play sound, ${SRC_LABEL[src]}`}
      >
        {src === 'none' ? <VolumeX size={size === 'lg' ? 38 : size === 'sm' ? 18 : 24} /> : <Volume2 size={size === 'lg' ? 38 : size === 'sm' ? 18 : 24} />}
        {label && <span className="speak-label">{label}</span>}
      </motion.button>
      {slowToo && src !== 'none' && (
        <motion.button className="speak-slow" whileTap={{ scale: 0.85 }} onClick={() => (cancelSequences(), run(true))} title="Play slowly" aria-label="Play slowly">
          <Snail size={size === 'sm' ? 15 : 18} />
        </motion.button>
      )}
      {size !== 'sm' && <span className={`src-tag src-${src}`}>{src === 'native' ? 'native speaker' : src === 'bank' ? 'voice bank' : src === 'approx' ? 'robot voice' : src === 'none' ? 'no voice' : ''}</span>}
    </div>
  );
}

// ---------- Record & compare ----------

export function RecordCompare({ model, onTake, compact, noModel }: { model: SayOpts; onTake?: (b: Blob) => void; compact?: boolean; noModel?: boolean }) {
  const [rec, setRec] = useState<Recorder | null>(null);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [lvl, setLvl] = useState(0);
  const [err, setErr] = useState('');
  const raf = useRef(0);
  const recRef = useRef<Recorder | null>(null);
  const played = useRef(false);
  const busy = useRef(false);
  // Always release the microphone when this card goes away.
  useEffect(
    () => () => {
      cancelAnimationFrame(raf.current);
      recRef.current?.stop();
      recRef.current = null;
      if (played.current) cancelSequences(); // don't let "model, then me" run on into the next card
    },
    [],
  );
  useEffect(() => setBlob(null), [model.text]);
  if (!canRecord()) return <div className="hint">Your browser can’t record here. Say it out loud anyway, it still counts!</div>;
  const start = async () => {
    if (busy.current || recRef.current) return;
    busy.current = true;
    setErr('');
    try {
      cancelSequences(); // "model, then me" must not play the old take into the new recording
      const r = await startRecording();
      recRef.current = r;
      setRec(r);
      sfx.pop();
      const loop = () => {
        setLvl(r.level());
        raf.current = requestAnimationFrame(loop);
      };
      loop();
    } catch (e) {
      const name = (e as { name?: string })?.name;
      setErr(name === 'NotFoundError' || name === 'OverconstrainedError' ? 'No microphone found. Say it out loud anyway.' : 'The microphone is blocked. Allow it in the browser to record yourself.');
    } finally {
      busy.current = false;
    }
  };
  const stop = async () => {
    const r = recRef.current;
    if (!r) return;
    recRef.current = null;
    cancelAnimationFrame(raf.current);
    const b = await r.stop();
    setRec(null);
    setLvl(0);
    setBlob(b);
    onTake?.(b);
    played.current = true;
    await playSequence([...(noModel ? [] : [() => say(model), () => wait(250)]), () => playBlob(b)]);
  };
  return (
    <div className={`recordbox ${compact ? 'compact' : ''}`}>
      <motion.button
        className={`rec-btn ${rec ? 'on' : ''}`}
        whileTap={{ scale: 0.88 }}
        animate={rec ? { boxShadow: `0 0 0 ${6 + lvl * 26}px rgba(255,80,120,.28)` } : { boxShadow: '0 0 0 0px rgba(255,80,120,0)' }}
        onClick={rec ? stop : start}
      >
        {rec ? (
          <>
            <Square size={16} /> Stop
          </>
        ) : (
          <>
            <Mic size={18} /> Record me
          </>
        )}
      </motion.button>
      {blob && !rec && (
        <div className="row gap">
          <Btn kind="soft" onClick={() => (cancelSequences(), playBlob(blob))}>
            <Play size={16} /> Me
          </Btn>
          {!noModel && <Btn
            kind="soft"
            onClick={() => ((played.current = true), playSequence([() => say(model), () => wait(200), () => playBlob(blob)]))}
          >
            <Repeat size={16} /> Model then me
          </Btn>}
        </div>
      )}
      {err && <div className="hint bad">{err}</div>}
    </div>
  );
}

// ---------- Timer ring ----------

export function TimerRing({ total, left, label, size = 64 }: { total: number; left: number; label?: ReactNode; size?: number }) {
  const r = size / 2 - 6;
  const c = 2 * Math.PI * r;
  const frac = total > 0 ? Math.max(0, Math.min(1, left / total)) : 0;
  const m = Math.floor(left / 60);
  const s = Math.floor(left % 60);
  return (
    <div className="timer" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,.15)" strokeWidth="6" fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={frac < 0.15 ? '#ff6b8b' : '#ffd84d'}
          strokeWidth="6"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - frac)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dashoffset .9s linear' }}
        />
      </svg>
      <div className="timer-text">
        {m}:{String(s).padStart(2, '0')}
        {label && <small>{label}</small>}
      </div>
    </div>
  );
}

// ---------- Misc ----------

export function Bar({ value, color }: { value: number; color?: string }) {
  return (
    <div className="bar">
      <motion.div className="bar-fill" style={{ background: color }} animate={{ width: `${Math.round(Math.max(0, Math.min(1, value)) * 100)}%` }} transition={{ type: 'spring', stiffness: 120, damping: 18 }} />
    </div>
  );
}

export function Header({ title, onBack, right }: { title: ReactNode; onBack?: () => void; right?: ReactNode }) {
  return (
    <div className="header">
      {onBack ? (
        <IconBtn label="Back" onClick={onBack}>
          <ArrowLeft size={20} />
        </IconBtn>
      ) : (
        <span style={{ width: 44 }} />
      )}
      <h2>{title}</h2>
      <div className="header-right">{right ?? <span style={{ width: 44 }} />}</div>
    </div>
  );
}

export function Pop({ children, k }: { children: ReactNode; k: string | number }) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={k}
        initial={{ opacity: 0, y: 30, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -24, scale: 0.96 }}
        transition={{ type: 'spring', stiffness: 260, damping: 22 }}
        className="pop"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

export function Card({ children, className = '', onClick, label }: { children: ReactNode; className?: string; onClick?: () => void; label?: string }) {
  const act = onClick ? () => (sfx.tap(), onClick()) : undefined;
  return (
    <motion.div
      className={`card ${className} ${onClick ? 'clickable' : ''}`}
      whileHover={onClick ? { y: -4, scale: 1.015 } : undefined}
      whileTap={onClick ? { scale: 0.97 } : undefined}
      onClick={act}
      // Clickable cards work with the keyboard and screen readers too.
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={label}
      onKeyDown={
        act
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                act();
              }
            }
          : undefined
      }
    >
      {children}
    </motion.div>
  );
}

export function shuffle<T>(a: T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

export function Toast({ msg }: { msg: string | null }) {
  return (
    <AnimatePresence>
      {msg && (
        <motion.div className="toast" role="status" aria-live="polite" initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 80, opacity: 0 }}>
          {msg}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Sheet({ children, onClose, label = 'Details' }: { children: ReactNode; onClose: () => void; label?: string }) {
  const body = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  const pushed = useRef(false);
  const pendingBack = useRef<number | undefined>(undefined);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    body.current?.focus();
    const key = (e: KeyboardEvent) => e.key === 'Escape' && close.current();
    window.addEventListener('keydown', key);
    // Back closes the sheet, not the screen under it. The sheet adds one history entry for its lifetime.
    // Development mode runs this effect twice, so removing the entry is delayed and cancelled on a remount.
    if (pendingBack.current) {
      window.clearTimeout(pendingBack.current);
      pendingBack.current = undefined;
    } else if (!pushed.current) {
      pushed.current = true;
      history.pushState({ relingo: 'sheet' }, '');
    }
    navState.sheets++;
    const pop = () => {
      pushed.current = false; // Back already removed our entry
      close.current();
    };
    window.addEventListener('popstate', pop);
    return () => {
      window.removeEventListener('keydown', key);
      window.removeEventListener('popstate', pop);
      navState.sheets--;
      if (pushed.current)
        pendingBack.current = window.setTimeout(() => {
          pendingBack.current = undefined;
          pushed.current = false;
          if (history.state?.relingo === 'sheet') {
            navState.ignorePops++;
            history.back();
          }
        }, 0);
      prev?.focus?.();
    };
  }, []);
  return createPortal(
    <div className="sheet" onClick={onClose}>
      <motion.div ref={body} tabIndex={-1} role="dialog" aria-modal="true" aria-label={label} className="sheet-body" initial={{ y: 300 }} animate={{ y: 0 }} onClick={(e) => e.stopPropagation()}>
        <button className="sheet-close" aria-label="Close" onClick={onClose}>
          <X size={20} />
        </button>
        {children}
      </motion.div>
    </div>,
    document.body,
  );
}

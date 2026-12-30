import { motion } from 'motion/react';

export type Mood = 'happy' | 'cheer' | 'think' | 'sleepy' | 'wow' | 'sad';

/**
 * "Lingo", Re:Lingo's own mascot: a bouncy speech-bubble creature (original artwork, drawn in SVG).
 */
export function Mascot({ mood = 'happy', size = 120, talk = false }: { mood?: Mood; size?: number; talk?: boolean }) {
  const eyes = {
    happy: (
      <>
        <ellipse className="blink" cx="44" cy="52" rx="6" ry="8" fill="#1b1035" />
        <ellipse className="blink" cx="76" cy="52" rx="6" ry="8" fill="#1b1035" />
        <circle cx="46" cy="49" r="2.2" fill="#fff" />
        <circle cx="78" cy="49" r="2.2" fill="#fff" />
      </>
    ),
    cheer: (
      <>
        <path d="M37 54 q7 -10 14 0" stroke="#1b1035" strokeWidth="4.5" fill="none" strokeLinecap="round" />
        <path d="M69 54 q7 -10 14 0" stroke="#1b1035" strokeWidth="4.5" fill="none" strokeLinecap="round" />
      </>
    ),
    think: (
      <>
        <ellipse cx="46" cy="50" rx="5" ry="7" fill="#1b1035" />
        <ellipse cx="78" cy="48" rx="5" ry="7" fill="#1b1035" />
        <path d="M68 37 l16 -4" stroke="#1b1035" strokeWidth="3.5" strokeLinecap="round" />
      </>
    ),
    sleepy: (
      <>
        <path d="M37 54 h14" stroke="#1b1035" strokeWidth="4.5" strokeLinecap="round" />
        <path d="M69 54 h14" stroke="#1b1035" strokeWidth="4.5" strokeLinecap="round" />
      </>
    ),
    wow: (
      <>
        <circle cx="44" cy="51" r="8" fill="#1b1035" />
        <circle cx="76" cy="51" r="8" fill="#1b1035" />
        <circle cx="47" cy="48" r="3" fill="#fff" />
        <circle cx="79" cy="48" r="3" fill="#fff" />
      </>
    ),
    sad: (
      <>
        <ellipse cx="44" cy="54" rx="5" ry="6" fill="#1b1035" />
        <ellipse cx="76" cy="54" rx="5" ry="6" fill="#1b1035" />
        <path d="M36 42 l12 4 M84 42 l-12 4" stroke="#1b1035" strokeWidth="3" strokeLinecap="round" />
      </>
    ),
  }[mood];
  const mouth =
    mood === 'sad' ? (
      <path d="M50 76 q10 -8 20 0" stroke="#1b1035" strokeWidth="4" fill="none" strokeLinecap="round" />
    ) : mood === 'wow' || talk ? (
      <ellipse className={talk ? 'talk' : ''} cx="60" cy="74" rx="7" ry="8" fill="#1b1035" />
    ) : mood === 'think' ? (
      <path d="M52 74 h14" stroke="#1b1035" strokeWidth="4" strokeLinecap="round" />
    ) : (
      <path d="M46 68 q14 16 28 0 z" fill="#1b1035" />
    );
  return (
    <motion.div
      className={`mascot mood-${mood}`}
      style={{ width: size, height: size }}
      animate={mood === 'cheer' ? { y: [0, -18, 0], rotate: [0, -6, 6, 0] } : { y: [0, -6, 0] }}
      transition={{ repeat: Infinity, duration: mood === 'cheer' ? 0.7 : 2.4, ease: 'easeInOut' }}
    >
      <svg viewBox="0 0 120 120" width={size} height={size} aria-hidden>
        <defs>
          <linearGradient id="lg-body" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffd84d" />
            <stop offset="1" stopColor="#ff8a3d" />
          </linearGradient>
        </defs>
        <ellipse cx="60" cy="112" rx="30" ry="5" fill="#000" opacity=".18" />
        {/* body: a speech bubble with a little tail */}
        <path
          d="M60 10 C92 10 108 30 108 58 C108 86 90 100 64 100 L44 110 L48 98 C24 94 12 80 12 58 C12 30 28 10 60 10 Z"
          fill="url(#lg-body)"
          stroke="#1b1035"
          strokeWidth="4"
        />
        <ellipse cx="38" cy="30" rx="12" ry="7" fill="#fff" opacity=".45" transform="rotate(-25 38 30)" />
        {eyes}
        <ellipse cx="32" cy="66" rx="7" ry="4" fill="#ff5f8f" opacity=".55" />
        <ellipse cx="88" cy="66" rx="7" ry="4" fill="#ff5f8f" opacity=".55" />
        {mouth}
        {mood === 'sleepy' && (
          <text x="92" y="24" fontSize="16" fontWeight="800" fill="#fff">
            z
          </text>
        )}
      </svg>
    </motion.div>
  );
}

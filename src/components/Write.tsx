// Stroke-order animation and tracing practice, using KanjiVG stroke data (CC BY-SA 3.0).
import { motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { asset } from '../lib/assets';
import { sfx } from '../lib/sfx';
import { Btn } from './ui';
import { Check, Play, RotateCcw } from './Icon';

let strokesP: Promise<Record<string, string[]>> | null = null;
export function loadStrokes(): Promise<Record<string, string[]>> {
  strokesP ??= fetch(asset('/data/strokes.json'))
    .then((r) => r.json())
    .then((j: { strokes: Record<string, string[]> }) => j.strokes)
    .catch(() => {
      strokesP = null;
      return {};
    });
  return strokesP;
}

export function useStrokes(char: string): string[] | null | undefined {
  const [s, setS] = useState<string[] | null | undefined>(undefined);
  useEffect(() => {
    let alive = true;
    loadStrokes().then((all) => alive && setS(all[char] ?? null));
    return () => {
      alive = false;
    };
  }, [char]);
  return s;
}

type Pt = { x: number; y: number };

function samplePath(d: string, n = 24): Pt[] {
  const ns = 'http://www.w3.org/2000/svg';
  const p = document.createElementNS(ns, 'path') as SVGPathElement;
  p.setAttribute('d', d);
  const len = p.getTotalLength?.() ?? 0;
  if (!len) return [];
  return Array.from({ length: n }, (_, i) => {
    const q = p.getPointAtLength((len * i) / (n - 1));
    return { x: q.x, y: q.y };
  });
}

const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);

/** Does a drawn stroke match the expected one? Checks direction, both ends and the overall shape. */
function matches(drawn: Pt[], expected: Pt[]): boolean {
  if (drawn.length < 2 || expected.length < 2) return false;
  const e0 = expected[0];
  const e1 = expected[expected.length - 1];
  const d0 = drawn[0];
  const d1 = drawn[drawn.length - 1];
  const strokeLen = expected.reduce((a, p, i) => (i ? a + dist(p, expected[i - 1]) : 0), 0);
  const tol = Math.max(16, Math.min(26, strokeLen * 0.35));
  if (dist(d0, e0) > tol || dist(d1, e1) > tol + 4) return false;
  const avg = drawn.reduce((a, p) => a + Math.min(...expected.map((q) => dist(p, q))), 0) / drawn.length;
  return avg < 11;
}

/** Animated stroke order. */
export function StrokeAnim({ char, size = 160, loopKey = 0 }: { char: string; size?: number; loopKey?: number }) {
  const strokes = useStrokes(char);
  if (!strokes) return <div className="write-fallback lang-ja" lang="ja" style={{ fontSize: size * 0.7 }}>{char}</div>;
  const per = 0.55;
  return (
    <svg key={loopKey} viewBox="0 0 109 109" width={size} height={size} className="stroke-anim">
      <rect x="0" y="0" width="109" height="109" rx="12" className="write-bg" />
      <path d="M54.5 4 V105 M4 54.5 H105" className="write-guide" />
      {strokes.map((d, i) => (
        <motion.path
          key={i}
          d={d}
          className="write-stroke"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ delay: i * per, duration: per * 0.9, ease: 'easeInOut' }}
        />
      ))}
    </svg>
  );
}

/** Trace the character stroke by stroke. */
export function WritePad({ char, onDone, size = 260 }: { char: string; onDone?: (clean: boolean) => void; size?: number }) {
  const strokes = useStrokes(char);
  const [k, setK] = useState(0);
  const [miss, setMiss] = useState(0);
  const [hint, setHint] = useState(false);
  const [ghost, setGhost] = useState(true);
  const [watch, setWatch] = useState(0);
  const [cur, setCur] = useState<Pt[]>([]);
  const drawing = useRef(false);
  const svgRef = useRef<SVGSVGElement>(null);
  const samples = useRef<Pt[][]>([]);
  useEffect(() => {
    samples.current = (strokes ?? []).map((d) => samplePath(d));
    setK(0);
    setMiss(0);
  }, [strokes]);

  if (strokes === undefined) return <div className="hint">Loading strokes…</div>;
  if (strokes === null) return <div className="hint">No stroke data for this character yet.</div>;

  const toPt = (e: React.PointerEvent): Pt => {
    const r = svgRef.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 109, y: ((e.clientY - r.top) / r.height) * 109 };
  };
  const done = k >= strokes.length;
  const finish = () => {
    drawing.current = false;
    if (done || cur.length < 2) return setCur([]);
    if (matches(cur, samples.current[k])) {
      sfx.pop();
      const nk = k + 1;
      setK(nk);
      setHint(false);
      if (nk >= strokes.length) {
        sfx.good();
        onDone?.(miss === 0);
      }
    } else {
      sfx.bad();
      setMiss((m) => m + 1);
      setHint(true);
    }
    setCur([]);
  };

  return (
    <div className="writepad">
      <div className="row gap center wrap">
        <StrokeAnim char={char} size={86} loopKey={watch} />
        <div className="hint">
          Stroke {Math.min(k + 1, strokes.length)} of {strokes.length}
          {miss > 0 && ` · ${miss} redo${miss > 1 ? 's' : ''}`}
        </div>
      </div>
      <svg
        ref={svgRef}
        viewBox="0 0 109 109"
        width={size}
        height={size}
        className="write-canvas"
        onPointerDown={(e) => {
          if (done) return;
          (e.target as Element).setPointerCapture?.(e.pointerId);
          drawing.current = true;
          setCur([toPt(e)]);
        }}
        onPointerMove={(e) => drawing.current && setCur((c) => [...c, toPt(e)])}
        onPointerUp={finish}
        onPointerCancel={finish}
      >
        <rect x="0" y="0" width="109" height="109" rx="12" className="write-bg" />
        <path d="M54.5 4 V105 M4 54.5 H105" className="write-guide" />
        {ghost && strokes.map((d, i) => <path key={'g' + i} d={d} className="write-ghost" />)}
        {strokes.slice(0, k).map((d, i) => (
          <path key={'d' + i} d={d} className="write-stroke done" />
        ))}
        {hint && !done && (
          <motion.path key={'h' + k + miss} d={strokes[k]} className="write-hint" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7 }} />
        )}
        {!done && !hint && samples.current[k]?.[0] && <circle cx={samples.current[k][0].x} cy={samples.current[k][0].y} r="3.2" className="write-start" />}
        {cur.length > 1 && <polyline points={cur.map((p) => `${p.x},${p.y}`).join(' ')} className="write-ink" />}
      </svg>
      <div className="row gap center wrap">
        <Btn kind="soft" onClick={() => setWatch(watch + 1)}>
          <Play size={16} /> Watch again
        </Btn>
        <Btn kind="soft" onClick={() => setGhost(!ghost)}>
          {ghost ? 'Hide guide' : 'Show guide'}
        </Btn>
        <Btn
          kind="ghost"
          onClick={() => {
            setK(0);
            setMiss(0);
            setHint(false);
          }}
        >
          <RotateCcw size={16} /> Restart
        </Btn>
      </div>
      {done && <div className="feedback good"><Check size={18} /> {miss === 0 ? 'Perfect strokes!' : 'Done. Try once more without the guide.'}</div>}
    </div>
  );
}

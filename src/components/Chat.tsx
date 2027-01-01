import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Dialogue, DialogueNode, LangId } from '../content/types';
import { say } from '../lib/audio';
import { sfx } from '../lib/sfx';
import { getState, useSettings } from '../lib/store';
import { canRecognize, recognize, similarity } from '../lib/speech';
import { lineOpts, rubyToKana } from '../lib/packs';
import { Btn, RecordCompare, Ruby, shuffle, SpeakBtn, Sprite, TText } from './ui';
import { Check, Ear, Lightbulb, Mic, Send } from './Icon';
import { Mascot } from './Mascot';

interface Line {
  who: 'npc' | 'you';
  node: Pick<DialogueNode, 'text' | 'reading' | 'romaji' | 'meaning'>;
}

export function ChatPlayer({
  lang,
  dialogue: raw,
  onDone,
  speakFirst = false,
}: {
  lang: LangId;
  dialogue: Dialogue;
  onDone: (score: { right: number; tries: number }) => void;
  speakFirst?: boolean;
}) {
  const st = useSettings();
  // Lines written with {me} use the learner's own name (Igbo only: names are written as they are).
  const [dialogue] = useState(() => withName(raw, lang));
  const [nodeId, setNodeId] = useState(dialogue.start);
  const [log, setLog] = useState<Line[]>([]);
  const [typing, setTyping] = useState(false);
  const [wrong, setWrong] = useState<{ i: number; fb?: string } | null>(null);
  const [said, setSaid] = useState<number | null>(null); // index of chosen correct answer awaiting "say it"
  const [score, setScore] = useState({ right: 0, tries: 0 });
  const [heard, setHeard] = useState<{ text: string; score: number } | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const [sf, setSf] = useState(speakFirst);
  const [spoke, setSpoke] = useState(false); // speak-first: learner has tried before seeing options
  const [listening, setListening] = useState(false);
  const node = dialogue.nodes[nodeId];
  const reactTimer = useRef<number | undefined>(undefined);
  const missed = useRef(new Set<string>()); // nodes where a wrong reply was picked, so no first-try point
  useEffect(() => () => window.clearTimeout(reactTimer.current), []);
  useEffect(() => setSpoke(false), [nodeId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [log, typing, said, wrong]);

  // NPC lines: type, speak, then move on.
  useEffect(() => {
    if (!node || node.speaker !== 'npc') return;
    let cancelled = false;
    setTyping(true);
    const t = window.setTimeout(async () => {
      if (cancelled) return;
      setTyping(false);
      setLog((l) => [...l, { who: 'npc', node }]);
      sfx.pop();
      await say(lineOpts(lang, node.text, node.reading));
      if (cancelled) return;
      if (node.end || !node.next) return;
      window.setTimeout(() => !cancelled && setNodeId(node.next!), 400);
    }, 700);
    return () => {
      cancelled = true;
      window.clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodeId]);

  // Replies come in a fresh order each turn, so the right one isn't always on top.
  const order = useMemo(() => shuffle((node?.choices ?? []).map((_, i) => i)), [nodeId, node]);

  if (!node) return <div className="hint">This chat is missing a line.</div>;

  const finished = (node.speaker === 'npc' && (node.end || !node.next) && log.length > 0 && !typing) || (node.speaker === 'you' && node.end && !node.choices);

  const pick = (i: number) => {
    if (reactTimer.current) return; // a wrong reply's reaction is about to play
    const c = node.choices![i];
    if (c.correct) {
      setScore((s) => ({ right: s.right + (missed.current.has(nodeId) ? 0 : 1), tries: s.tries + 1 }));
      sfx.good();
      setWrong(null);
      setSaid(i);
      setHeard(null);
    } else {
      sfx.bad();
      missed.current.add(nodeId);
      setWrong({ i, fb: c.feedback });
      // Some wrong replies have their own reaction written into the chat: play it, then come back.
      const correct = node.choices!.find((x) => x.correct);
      const react = dialogue.nodes[c.next];
      if (react && react.speaker === 'npc' && c.next !== correct?.next) {
        reactTimer.current = window.setTimeout(() => {
          reactTimer.current = undefined;
          setLog((l) => [...l, { who: 'you', node: c }]);
          setWrong(null);
          setSaid(null);
          setNodeId(c.next);
        }, 1400);
      }
    }
  };

  const confirmSaid = () => {
    const c = node.choices![said!];
    setLog((l) => [...l, { who: 'you', node: c }]);
    setSaid(null);
    setWrong(null);
    setHeard(null);
    setNodeId(c.next);
  };

  const listenMe = async (target: { text: string; reading?: string }) => {
    if (listening) return;
    setListening(true);
    const r = recognize('ja-JP');
    const t = window.setTimeout(() => r.stop(), 6000);
    const res = await r.promise;
    window.clearTimeout(t);
    setListening(false);
    const s = similarity(res, [rubyToKana(target.text), target.reading ?? '']);
    setHeard({ text: res[0] ?? '(nothing heard)', score: s });
    if (s > 0.6) sfx.good();
  };

  return (
    <div className="chat">
      <div className="chat-top">
        <Sprite emoji={dialogue.scene} size={40} />
        <div className="grow">
          <b>
            <Ruby lang={lang} text={dialogue.title} />
          </b>
          <div className="hint">
            <Ruby lang={lang} text={dialogue.intro} />
          </div>
        </div>
        <button className={`chip small ${sf ? 'on' : ''}`} onClick={() => setSf(!sf)} title="Say each reply before seeing the options">
          <Mic size={16} /> Speak first
        </button>
      </div>
      <div className="chat-log" aria-live="polite">
        {log.map((l, i) => (
          <motion.div
            key={i}
            className={`bubble-row ${l.who}`}
            initial={{ opacity: 0, scale: 0.6, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 420, damping: 22 }}
          >
            {l.who === 'npc' && <Sprite emoji={dialogue.npc.emoji} size={42} />}
            <div className={`bubble ${l.who}`}>
              {l.who === 'npc' && <div className="bubble-name">{dialogue.npc.name}</div>}
              <TText lang={lang} text={l.node.text} romaji={l.node.romaji} meaning={l.node.meaning} size="sm" tapMeaning={lang === 'ig' && l.who === 'npc'} />
              <SpeakBtn opts={lineOpts(lang, l.node.text, l.node.reading)} size="sm" slowToo />
            </div>
            {l.who === 'you' && <Mascot mood="happy" size={40} />}
          </motion.div>
        ))}
        {typing && (
          <div className="bubble-row npc">
            <Sprite emoji={dialogue.npc.emoji} size={42} />
            <div className="bubble npc typing">
              <span />
              <span />
              <span />
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <AnimatePresence mode="wait">
        {node.speaker === 'you' && node.choices && said === null && sf && !spoke && (
          <motion.div key={'f' + nodeId} className="chat-say" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
            <div className="q-instr">Your turn: say it before you see the options</div>
            <div className="intent"><Lightbulb size={16} /> {node.choices.find((c) => c.correct)?.meaning ?? node.meaning}</div>
            <RecordCompare model={lineOpts(lang, node.choices.find((c) => c.correct)?.text ?? '', node.choices.find((c) => c.correct)?.reading)} compact noModel />
            <Btn big onClick={() => setSpoke(true)}>
              I said it → show replies
            </Btn>
          </motion.div>
        )}
        {node.speaker === 'you' && node.choices && said === null && (!sf || spoke) && (
          <motion.div key={'c' + nodeId} className="chat-choices" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}>
            <div className="q-instr">{st.hintMode === 'target' ? (lang === 'ig' ? 'Zaa' : 'こたえて') : 'You want to say:'}</div>
            <div className="intent">
              <Lightbulb size={16} /> {node.choices.find((c) => c.correct)?.meaning ?? node.meaning}
            </div>
            {order.map((i) => [node.choices![i], i] as const).map(([c, i]) => (
              <motion.div key={i} className={`choice ${wrong?.i === i ? 'wrong' : ''}`} animate={wrong?.i === i ? { x: [0, -8, 8, -5, 5, 0] } : {}}>
                <button className="choice-main" onClick={() => pick(i)}>
                  {/* No English on the options: match the Igbo or Japanese to what you want to say. */}
                  <TText lang={lang} text={c.text} romaji={c.romaji} size="sm" />
                </button>
                <SpeakBtn opts={lineOpts(lang, c.text, c.reading)} size="sm" slowToo={false} />
              </motion.div>
            ))}
            {wrong && (
              <motion.div className="feedback bad" initial={{ scale: 0.8 }} animate={{ scale: 1 }}>
                <Mascot mood="think" size={40} /> <span>{node.choices[wrong.i]?.meaning && <><b>That means “{node.choices[wrong.i].meaning}”.</b> </>}<Ruby lang={lang} text={wrong.fb ?? 'Try another one.'} /></span>
              </motion.div>
            )}
          </motion.div>
        )}
        {node.speaker === 'you' && node.choices && said !== null && (
          <motion.div key={'s' + nodeId} className="chat-say" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
            <div className="feedback good"><Check size={18} /> <Ruby lang={lang} text={node.choices[said].feedback ?? 'Nice choice!'} /></div>
            <div className="q-instr">Now say it out loud:</div>
            <TText lang={lang} text={node.choices[said].text} romaji={node.choices[said].romaji} meaning={node.choices[said].meaning} size="md" center />
            <SpeakBtn opts={lineOpts(lang, node.choices[said].text, node.choices[said].reading)} />
            <RecordCompare model={lineOpts(lang, node.choices[said].text, node.choices[said].reading)} compact />
            {canRecognize(lang === 'ja' ? 'ja-JP' : 'ig') && (
              <Btn kind="soft" onClick={() => listenMe(node.choices![said])}>
                <Ear size={18} /> {listening ? 'Listening… speak now' : 'Check my pronunciation (online)'}
              </Btn>
            )}
            {heard && (
              <div className={`feedback ${heard.score > 0.6 ? 'good' : 'bad'}`}>
                Heard: “{heard.text}” · {Math.round(heard.score * 100)}% match
              </div>
            )}
            <Btn big kind="good" onClick={confirmSaid}>
              Send <Send size={16} />
            </Btn>
          </motion.div>
        )}
        {node.speaker === 'you' && !node.choices && (
          <motion.div key={'y' + nodeId} className="chat-say" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
            <div className="q-instr">Say this:</div>
            <TText lang={lang} text={node.text} romaji={node.romaji} meaning={node.meaning} center />
            <SpeakBtn opts={lineOpts(lang, node.text, node.reading)} />
            <RecordCompare model={{ lang, text: node.text, speech: node.reading }} compact />
            <Btn
              big
              kind="good"
              onClick={() => {
                setLog((l) => [...l, { who: 'you', node }]);
                if (node.next) setNodeId(node.next);
                else onDone(score);
              }}
            >
              Send <Send size={16} />
            </Btn>
          </motion.div>
        )}
        {finished && (
          <motion.div key="end" className="chat-end" initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
            <Mascot mood="cheer" size={70} />
            <div>
              <b>Chat complete!</b>
              <div className="hint">
                {score.right} of {score.tries} replies right on the first try
              </div>
            </div>
            <Btn big kind="good" onClick={() => onDone(score)}>
              Done <Check size={18} />
            </Btn>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function withName(d: Dialogue, lang: LangId): Dialogue {
  if (!JSON.stringify(d).includes('{me}')) return d;
  const own = getState().name.trim();
  const name = lang === 'ig' && /^[\p{L}' -]{1,24}$/u.test(own) ? own : 'Ada';
  return JSON.parse(JSON.stringify(d).split('{me}').join(name.replace(/["\\]/g, ''))) as Dialogue;
}

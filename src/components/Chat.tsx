import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import type { Dialogue, DialogueNode, LangId } from '../content/types';
import { say } from '../lib/audio';
import { sfx } from '../lib/sfx';
import { useSettings } from '../lib/store';
import { canRecognize, recognize, similarity } from '../lib/speech';
import { rubyToKana } from '../lib/packs';
import { Btn, RecordCompare, SpeakBtn, Sprite, TText } from './ui';
import { Mascot } from './Mascot';

interface Line {
  who: 'npc' | 'you';
  node: Pick<DialogueNode, 'text' | 'reading' | 'romaji' | 'meaning'>;
}

export function ChatPlayer({ lang, dialogue, onDone }: { lang: LangId; dialogue: Dialogue; onDone: (score: { right: number; tries: number }) => void }) {
  const st = useSettings();
  const [nodeId, setNodeId] = useState(dialogue.start);
  const [log, setLog] = useState<Line[]>([]);
  const [typing, setTyping] = useState(false);
  const [wrong, setWrong] = useState<{ i: number; fb?: string } | null>(null);
  const [said, setSaid] = useState<number | null>(null); // index of chosen correct answer awaiting "say it"
  const [score, setScore] = useState({ right: 0, tries: 0 });
  const [heard, setHeard] = useState<{ text: string; score: number } | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const node = dialogue.nodes[nodeId];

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
      await say({ lang, text: node.text, speech: node.reading ?? rubyToKana(node.text) });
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

  if (!node) return <div className="hint">This chat is missing a line.</div>;

  const finished = (node.speaker === 'npc' && (node.end || !node.next) && log.length > 0 && !typing) || (node.speaker === 'you' && node.end && !node.choices);

  const pick = (i: number) => {
    const c = node.choices![i];
    if (c.correct) {
      setScore((s) => ({ right: s.right + (wrong ? 0 : 1), tries: s.tries + 1 }));
      sfx.good();
      setWrong(null);
      setSaid(i);
      setHeard(null);
    } else {
      sfx.bad();
      setWrong({ i, fb: c.feedback });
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
    const r = recognize('ja-JP');
    const res = await r.promise;
    const s = similarity(res, [rubyToKana(target.text), target.reading ?? '']);
    setHeard({ text: res[0] ?? '(nothing heard)', score: s });
    if (s > 0.6) sfx.good();
  };

  return (
    <div className="chat">
      <div className="chat-top">
        <Sprite emoji={dialogue.scene} size={40} />
        <div>
          <b>{dialogue.title}</b>
          <div className="hint">{dialogue.intro}</div>
        </div>
      </div>
      <div className="chat-log">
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
              <TText lang={lang} text={l.node.text} romaji={l.node.romaji} meaning={l.node.meaning} size="sm" />
              <SpeakBtn opts={{ lang, text: l.node.text, speech: l.node.reading ?? rubyToKana(l.node.text) }} size="sm" slowToo />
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
        {node.speaker === 'you' && node.choices && said === null && (
          <motion.div key={'c' + nodeId} className="chat-choices" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}>
            <div className="q-instr">{st.hintMode === 'target' ? (lang === 'ig' ? 'Zaa' : 'こたえて') : 'Your reply:'}</div>
            {node.choices.map((c, i) => (
              <motion.div key={i} className={`choice ${wrong?.i === i ? 'wrong' : ''}`} animate={wrong?.i === i ? { x: [0, -8, 8, -5, 5, 0] } : {}}>
                <button className="choice-main" onClick={() => pick(i)}>
                  <TText lang={lang} text={c.text} romaji={c.romaji} meaning={st.hintMode === 'en' ? c.meaning : undefined} size="sm" />
                </button>
                <SpeakBtn opts={{ lang, text: c.text, speech: c.reading ?? rubyToKana(c.text) }} size="sm" slowToo={false} />
              </motion.div>
            ))}
            {wrong && (
              <motion.div className="feedback bad" initial={{ scale: 0.8 }} animate={{ scale: 1 }}>
                <Mascot mood="think" size={40} /> {wrong.fb ?? 'Not quite. Try another one.'}
              </motion.div>
            )}
          </motion.div>
        )}
        {node.speaker === 'you' && node.choices && said !== null && (
          <motion.div key={'s' + nodeId} className="chat-say" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
            <div className="feedback good">✓ {node.choices[said].feedback ?? 'Nice choice!'}</div>
            <div className="q-instr">Now say it out loud:</div>
            <TText lang={lang} text={node.choices[said].text} romaji={node.choices[said].romaji} meaning={node.choices[said].meaning} size="md" center />
            <SpeakBtn opts={{ lang, text: node.choices[said].text, speech: node.choices[said].reading ?? rubyToKana(node.choices[said].text) }} />
            <RecordCompare model={{ lang, text: node.choices[said].text, speech: node.choices[said].reading ?? rubyToKana(node.choices[said].text) }} compact />
            {canRecognize(lang === 'ja' ? 'ja-JP' : 'ig') && (
              <Btn kind="soft" onClick={() => listenMe(node.choices![said])}>
                👂 Check my pronunciation (online)
              </Btn>
            )}
            {heard && (
              <div className={`feedback ${heard.score > 0.6 ? 'good' : 'bad'}`}>
                Heard: “{heard.text}” · {Math.round(heard.score * 100)}% match
              </div>
            )}
            <Btn big kind="good" onClick={confirmSaid}>
              Send ➤
            </Btn>
          </motion.div>
        )}
        {node.speaker === 'you' && !node.choices && (
          <motion.div key={'y' + nodeId} className="chat-say" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
            <div className="q-instr">Say this:</div>
            <TText lang={lang} text={node.text} romaji={node.romaji} meaning={node.meaning} center />
            <SpeakBtn opts={{ lang, text: node.text, speech: node.reading ?? rubyToKana(node.text) }} />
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
              Send ➤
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
              Done ✓
            </Btn>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

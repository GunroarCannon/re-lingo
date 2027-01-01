import { motion } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { LangId } from '../content/types';
import { Mascot } from '../components/Mascot';
import { sfx } from '../lib/sfx';
import { Btn, Card, Header, SpeakBtn, Sprite, TText } from '../components/ui';
import { hasVoice, igboRespell, pickVoice, playBlob, say } from '../lib/audio';
import { bankKeys, deleteRecording, getRecording, putRecording, refreshBankKeys } from '../lib/db';
import { indexPack, itemKey, PACKS } from '../lib/packs';
import { canRecord, startRecording, type Recorder } from '../lib/recorder';
import { knownCount } from '../lib/srs';
import { exportState, getState, importState, resetAll, setState, today, useStore } from '../lib/store';
import { installPrompt, promptInstall } from '../lib/install';
import { notify } from '../lib/notify';
import { lineOpts } from '../lib/packs';
import type { LucideIcon } from 'lucide-react';
import { Award, Bell, Info, Bot, CalendarPlus, Download, Flag, Flame, Mic, MoodFace, Play, Smartphone, Sparkles, Square, Star, Target, Trash2, Trophy, Upload } from '../components/Icon';

// ---------- Voice Bank ----------

interface BankRow {
  key: string;
  text: string;
  meaning: string;
  romaji?: string;
  emoji?: string;
}

function bankRows(lang: LangId, filter: 'mine' | 'lines' | 'recorded' | 'all', introduced: string[]): BankRow[] {
  const pack = PACKS[lang];
  const items: BankRow[] = [
    ...pack.words.filter((w) => !w.audio).map((w) => ({ key: itemKey(lang, 'w', w.id), text: w.term, meaning: w.meaning, romaji: w.romaji, emoji: w.emoji })),
    ...pack.phrases.filter((p) => !p.audio).map((p) => ({ key: itemKey(lang, 'p', p.id), text: p.text, meaning: p.meaning, romaji: p.romaji })),
  ];
  if (filter === 'mine') return items.filter((r) => introduced.includes(r.key)).reverse();
  if (filter === 'lines') {
    const level = pack.units[Math.min(getState().progress[lang].unit, pack.units.length - 1)]?.level ?? 1;
    const out: BankRow[] = [];
    const seen = new Set<string>();
    const push = (text: string, meaning: string, romaji?: string, reading?: string) => {
      const o = lineOpts(lang, text, reading);
      if (o.audio || seen.has(o.bankKey)) return;
      seen.add(o.bankKey);
      out.push({ key: o.bankKey, text, meaning, romaji });
    };
    for (const d of pack.dialogues.filter((d) => d.level <= level + 1))
      for (const n of Object.values(d.nodes)) if (n.speaker === 'npc' && !n.text.includes('{me}')) push(n.text, n.meaning, n.romaji, n.reading);
    for (const st of pack.stories.filter((x) => x.level <= level + 1)) for (const pg of st.pages) push(pg.text, pg.meaning, pg.romaji, pg.reading);
    return out;
  }
  if (filter === 'recorded') return items.filter((r) => bankKeys.has(r.key));
  return items;
}

async function blobToDataUrl(b: Blob): Promise<string> {
  return new Promise((res) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result));
    r.readAsDataURL(b);
  });
}

export function VoiceBank({ lang, onBack }: { lang: LangId; onBack: () => void }) {
  const pack = PACKS[lang];
  const introduced = useStore((s) => s.progress[lang].introduced);
  const [who, setWho] = useState(() => localStorage.getItem('relingo.voice.who') ?? '');
  const [filter, setFilter] = useState<'mine' | 'lines' | 'recorded' | 'all'>('mine');
  const [rec, setRec] = useState<{ key: string; r: Recorder } | null>(null);
  const [mode, setMode] = useState<number | null>(null); // record mode: index into the list frozen when it opened
  const [recList, setRecList] = useState<typeof rows>([]);
  const [ver, force] = useState(0);
  const recRef = useRef<Recorder | null>(null);
  useEffect(() => {
    refreshBankKeys().then(() => force((x) => x + 1));
    return () => {
      recRef.current?.stop();
    };
  }, []);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const rows = useMemo(() => bankRows(lang, filter, introduced), [filter, introduced, lang, ver]);

  const start = async (key: string) => {
    if (recRef.current) return;
    try {
      const r = await startRecording();
      recRef.current = r;
      setRec({ key, r });
    } catch {
      alert('The microphone is blocked. Allow it in your browser settings to record.');
    }
  };
  const stop = async (text: string, autoplay = true) => {
    const r = recRef.current;
    if (!r || !rec) return;
    recRef.current = null;
    const blob = await r.stop();
    await putRecording('bank:' + rec.key, { blob, text, by: who || 'someone', at: Date.now() });
    await refreshBankKeys();
    setRec(null);
    force((x) => x + 1);
    if (autoplay) await playBlob(blob);
  };

  const exportBank = async () => {
    const keys = [...bankKeys].filter((k) => k.startsWith(lang + ':'));
    const out = [];
    for (const k of keys) {
      const r = await getRecording('bank:' + k);
      if (r) out.push({ key: k, text: r.text, by: r.by, at: r.at, data: await blobToDataUrl(r.blob) });
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ relingoVoiceBank: 1, lang, items: out })], { type: 'application/json' }));
    a.download = `relingo-voicebank-${lang}-${today()}.json`;
    a.click();
  };
  const importBank = async (f: File) => {
    try {
      const j = JSON.parse(await f.text()) as { relingoVoiceBank: number; items: { key: string; text: string; by: string; at: number; data: string }[] };
      if (!j.relingoVoiceBank) throw new Error('bad');
      for (const it of j.items) {
        const blob = await (await fetch(it.data)).blob();
        await putRecording('bank:' + it.key, { blob, text: it.text, by: it.by, at: it.at });
      }
      await refreshBankKeys();
      force((x) => x + 1);
      alert(`${j.items.length} recordings imported.`);
    } catch {
      alert('That file is not a Re:Lingo Voice Bank backup.');
    }
  };

  // ---- Record mode: big text, one tap per line, auto-advance ----
  if (mode !== null) {
    const todo = recList;
    const r = todo[mode];
    const doneCount = todo.filter((x) => bankKeys.has(x.key)).length;
    return (
      <div className="screen">
        <Header title="Record mode" onBack={() => setMode(null)} />
        {!r ? (
          <div className="empty">
            <Mascot mood="cheer" size={100} />
            <p>All done. Thank {who || 'your speaker'}!</p>
            <Btn big onClick={() => setMode(null)}>
              Back
            </Btn>
          </div>
        ) : (
          <div className="record-mode">
            <div className="hint">
              Hand the phone to {who || 'your speaker'}. Line {mode + 1} of {todo.length}, {doneCount} recorded.
            </div>
            <div className={`record-text lang-${lang}`} lang={lang}>
              <TText lang={lang} text={r.text} romaji={r.romaji} meaning={r.meaning} size="xl" center forceMeaning />
            </div>
            <motion.button
              className={`rec-big ${rec ? 'on' : ''}`}
              whileTap={{ scale: 0.9 }}
              onClick={async () => {
                if (rec) {
                  await stop(r.text, false);
                  sfx.good();
                  setMode(mode + 1);
                } else start(r.key);
              }}
            >
              {rec ? <><Square size={18} /> Done</> : <><Mic size={18} /> Tap and read it</>}
            </motion.button>
            <div className="row gap center">
              <Btn kind="ghost" disabled={!!rec} onClick={() => setMode(mode + 1)}>
                Skip this one
              </Btn>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="screen">
      <Header title="Voice Bank" onBack={onBack} />
      <Card>
        <div className="row gap">
          <Mascot mood="wow" size={60} />
          <div>
            <b>Record the people around you.</b>
            <p className="hint">
              Ask a parent, relative or friend who speaks {pack.name} to read words, phrases and chat lines. Their voice replaces the robot voice everywhere in the app (in lessons, chats and stories) and stays on this device.
            </p>
          </div>
        </div>
        <input
          className="input"
          placeholder="Who is speaking? (e.g. Mum, Uncle Obi)"
          value={who}
          onChange={(e) => {
            setWho(e.target.value);
            localStorage.setItem('relingo.voice.who', e.target.value);
          }}
        />
        <div className="row gap wrap" style={{ marginTop: 10 }}>
          <Btn kind="gold" disabled={!canRecord()} onClick={() => (setRecList(rows.filter((r) => !bankKeys.has(r.key))), setMode(0))}>
            <Mic size={18} /> Record mode ({rows.filter((r) => !bankKeys.has(r.key)).length} to go)
          </Btn>
          <Btn kind="soft" onClick={exportBank}>
            <Download size={18} /> Save recordings
          </Btn>
          <label className="btn btn-soft filebtn">
            <Upload size={18} /> Load
            <input type="file" accept="application/json" hidden onChange={(e) => e.target.files?.[0] && importBank(e.target.files[0])} />
          </label>
        </div>
      </Card>
      {!canRecord() && <div className="hint bad">This browser can’t record audio.</div>}
      <div className="seg">
        <button className={filter === 'mine' ? 'on' : ''} onClick={() => setFilter('mine')}>
          Learned
        </button>
        <button className={filter === 'lines' ? 'on' : ''} onClick={() => setFilter('lines')}>
          Chat & story lines
        </button>
        <button className={filter === 'recorded' ? 'on' : ''} onClick={() => setFilter('recorded')}>
          Recorded ({bankKeys.size})
        </button>
        <button className={filter === 'all' ? 'on' : ''} onClick={() => setFilter('all')}>
          Everything
        </button>
      </div>
      {rows.length === 0 && <div className="hint">Nothing here yet. Learn a few items in a session first, or pick “Everything”.</div>}
      <div className="stack">
        {rows.slice(0, 150).map((r) => {
          const has = bankKeys.has(r.key);
          const recording = rec?.key === r.key;
          return (
            <div key={r.key} className={`lib-row ${has ? 'has-rec' : ''}`}>
              <Sprite emoji={r.emoji} size={32} />
              <div className="grow">
                <TText lang={lang} text={r.text} romaji={r.romaji} meaning={r.meaning} size="sm" forceMeaning />
              </div>
              {has && (
                <>
                  <button
                    className="mini"
                    aria-label="Play recording"
                    onClick={async () => {
                      const x = await getRecording('bank:' + r.key);
                      if (x) playBlob(x.blob);
                    }}
                  >
                    <Play size={16} />
                  </button>
                  <button
                    className="mini"
                    aria-label="Delete recording"
                    onClick={async () => {
                      await deleteRecording('bank:' + r.key);
                      await refreshBankKeys();
                      force((x) => x + 1);
                    }}
                  >
                    <Trash2 size={16} />
                  </button>
                </>
              )}
              <motion.button
                className={`mini rec ${recording ? 'on' : ''}`}
                aria-label={recording ? 'Stop recording' : 'Record'}
                whileTap={{ scale: 0.85 }}
                disabled={!!rec && !recording}
                onClick={() => (recording ? stop(r.text) : start(r.key))}
              >
                {recording ? <Square size={16} /> : <Mic size={16} />}
              </motion.button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ---------- Stats & check-ins ----------

const BADGES: Record<string, [LucideIcon, string]> = {
  'first-session': [Sparkles, 'First session'],
  'streak-3': [Flame, '3-day streak'],
  'streak-7': [Award, '7-day streak'],
  'streak-30': [Trophy, '30-day streak'],
  perfect: [Target, 'Perfect session'],
};

export function Stats({ onBack }: { onBack?: () => void }) {
  const s = useStore((x) => x);
  const days = Array.from({ length: 28 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (27 - i));
    const k = today(d);
    return { k, min: s.minutesByDate[k] ?? 0 };
  });
  const max = Math.max(s.settings.dailyGoalMin, ...days.map((d) => d.min));
  const totalMin = Object.values(s.minutesByDate).reduce((a, b) => a + b, 0);
  const hardCount: Record<string, number> = {};
  s.checkins.slice(-20).forEach((c) => c.hard.forEach((h) => (hardCount[h] = (hardCount[h] ?? 0) + 1)));
  const topHard = Object.entries(hardCount)
    .filter(([h]) => h !== 'Nothing!')
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);
  return (
    <div className="screen">
      <Header title="Progress" onBack={onBack} />
      <div className="stat-row">
        <div className="stat">
          <b><Flame size={20} className="ic-fire" /> {s.streak}</b>
          <small>streak (best {s.bestStreak})</small>
        </div>
        <div className="stat">
          <b><Star size={20} className="ic-star" /> {s.xp}</b>
          <small>XP</small>
        </div>
        <div className="stat">
          <b>{totalMin}</b>
          <small>minutes</small>
        </div>
      </div>
      <div className="stat-row">
        {(['ig', 'ja'] as LangId[]).map((l) => (
          <div key={l} className="stat">
            <b>
              <Flag lang={l} size={22} /> {knownCount(l)}
            </b>
            <small>
              {PACKS[l].name} items known · unit {s.progress[l].unit + 1}
            </small>
          </div>
        ))}
      </div>
      <Card>
        <b>Last 4 weeks</b>
        <div className="chart">
          <div className="chart-goal" style={{ bottom: `${(s.settings.dailyGoalMin / max) * 100}%` }} aria-hidden="true" />
          {days.map((d) => (
            <div key={d.k} className="chart-col" title={`${d.k}: ${d.min} min`}>
              <motion.div className={`chart-bar ${d.min >= s.settings.dailyGoalMin ? 'full' : ''}`} initial={{ height: 0 }} animate={{ height: `${(d.min / max) * 100}%` }} />
            </div>
          ))}
        </div>
        <small className="hint">Dashed line: your goal of {s.settings.dailyGoalMin} min a day</small>
      </Card>
      {topHard.length > 0 && (
        <Card>
          <b>What has felt hard lately</b>
          <p className="hint">From your last check-ins: {topHard.map(([h, n]) => `${h.toLowerCase()} (${n}×)`).join(', ')}. The Practice tab has drills for each.</p>
        </Card>
      )}
      <Card>
        <b>Badges</b>
        <div className="badges">
          {Object.entries(BADGES).map(([id, [BadgeIcon, t]]) => (
            <div key={id} className={`badgeitem ${s.badges.includes(id) ? 'got' : ''}`}>
              <span className="ic-tile badge-ic"><BadgeIcon size={24} /></span>
              <small>{t}</small>
            </div>
          ))}
        </div>
      </Card>
      <h3>Check-ins</h3>
      {s.checkins.length === 0 && <div className="hint">Finish a session to log your first check-in.</div>}
      <div className="stack">
        {[...s.checkins]
          .reverse()
          .slice(0, 40)
          .map((c) => (
            <div key={c.at} className="lib-row">
              <MoodFace v={c.mood} size={36} />
              <div className="grow">
                <b>
                  <Flag lang={c.lang} size={18} /> {new Date(c.at).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })} · {c.minutes} min · +{c.xp} XP
                </b>
                <div className="hint">
                  {c.total ? `${Math.round((c.correct / c.total) * 100)}% right` : ''}
                  {c.hard.length ? ` · hard: ${c.hard.join(', ')}` : ''}
                </div>
                {c.note && <div className="note-small">“{c.note}”</div>}
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}

// ---------- Settings ----------

function icsFor(time: string): string {
  const [h, m] = time.split(':').map(Number);
  const d = new Date();
  d.setHours(h, m, 0, 0);
  const pad = (n: number) => String(n).padStart(2, '0');
  const stamp = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(h)}${pad(m)}00`;
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Re:Lingo//EN',
    'BEGIN:VEVENT',
    `UID:relingo-daily-${Date.now()}@relingo`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${stamp}`,
    'DURATION:PT15M',
    'RRULE:FREQ=DAILY',
    'SUMMARY:Re:Lingo — 15 minutes of practice',
    'DESCRIPTION:Open Re:Lingo and do one session.',
    'BEGIN:VALARM',
    'TRIGGER:PT0M',
    'ACTION:DISPLAY',
    'DESCRIPTION:Re:Lingo time!',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

function download(name: string, text: string, type: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

export function Settings({ go }: { go: (s: string) => void }) {
  const st = useStore((s) => s.settings);
  const set = <K extends keyof typeof st>(k: K, v: (typeof st)[K]) =>
    setState((s) => {
      s.settings[k] = v;
    });
  const [canInstall, setCanInstall] = useState(!!installPrompt.e);
  useEffect(() => installPrompt.on(() => setCanInstall(!!installPrompt.e)), []);
  const jaVoice = pickVoice('ja');
  return (
    <div className="screen">
      <Header title="Settings" />
      {!canInstall && /iPhone|iPad|iPod/.test(navigator.userAgent) && !matchMedia('(display-mode: standalone)').matches && (
        <Card className="install-card">
          <div className="row gap">
            <span className="ic-tile"><Smartphone size={26} /></span>
            <div className="grow">
              <b>Install on iPhone or iPad</b>
              <div className="hint">In Safari, tap Share, then “Add to Home Screen”. Installed, it works offline and Safari keeps your progress safe.</div>
            </div>
          </div>
        </Card>
      )}
      {canInstall && (
        <Card className="install-card">
          <div className="row gap">
            <span className="ic-tile"><Smartphone size={26} /></span>
            <div className="grow">
              <b>Install Re:Lingo</b>
              <div className="hint">Get an app icon and study offline, on phone or PC.</div>
            </div>
            <Btn kind="gold" onClick={() => promptInstall()}>
              Install
            </Btn>
          </div>
        </Card>
      )}
      <Card>
        <b>Session</b>
        <label className="field">
          Length
          <div className="seg small">
            {[5, 10, 15, 20, 30].map((m) => (
              <button key={m} className={st.sessionMinutes === m ? 'on' : ''} onClick={() => set('sessionMinutes', m)}>
                {m} min
              </button>
            ))}
          </div>
        </label>
        <label className="field">
          New items per session: <b>{st.newPerSession}</b>
          <input type="range" min={3} max={15} value={st.newPerSession} onChange={(e) => set('newPerSession', +e.target.value)} />
        </label>
        <label className="field">
          Daily goal: <b>{st.dailyGoalMin} min</b>
          <input type="range" min={5} max={60} step={5} value={st.dailyGoalMin} onChange={(e) => set('dailyGoalMin', +e.target.value)} />
        </label>
      </Card>
      <Card>
        <b>Language help</b>
        <label className="field">
          Hints
          <div className="seg small">
            {(
              [
                ['en', 'English'],
                ['mix', 'Mixed'],
                ['target', 'Immersion'],
              ] as const
            ).map(([v, t]) => (
              <button key={v} className={st.hintMode === v ? 'on' : ''} onClick={() => set('hintMode', v)}>
                {t}
              </button>
            ))}
          </div>
        </label>
        <label className="field">
          Furigana (Japanese)
          <div className="seg small">
            {(
              [
                ['on', 'Always'],
                ['auto', 'Hide on kanji I know'],
                ['off', 'Never'],
              ] as const
            ).map(([v, t]) => (
              <button key={v} className={st.furigana === v ? 'on' : ''} onClick={() => set('furigana', v)}>
                {t}
              </button>
            ))}
          </div>
        </label>
        <label className="field">
          Romaji (Japanese in Latin letters)
          <div className="seg small">
            {(
              [
                [true, 'Always'],
                ['auto', 'Only for kana I can’t read yet'],
                [false, 'Never'],
              ] as const
            ).map(([v, t]) => (
              <button key={String(v)} className={st.romaji === v ? 'on' : ''} onClick={() => set('romaji', v)}>
                {t}
              </button>
            ))}
          </div>
        </label>
        <label className="field">
          New kana per session
          <div className="seg small">
            {(
              [
                ['sprint', 'Sprint: up to a full session'],
                ['steady', 'Steady: 3 a session'],
              ] as const
            ).map(([v, t]) => (
              <button key={v} className={st.kanaPace === v ? 'on' : ''} onClick={() => set('kanaPace', v)}>
                {t}
              </button>
            ))}
          </div>
        </label>
      </Card>
      <Card>
        <b>Sound</b>
        <label className="field">
          Speech speed: <b>{st.speechRate.toFixed(2)}×</b>
          <input type="range" min={0.5} max={1.2} step={0.05} value={st.speechRate} onChange={(e) => set('speechRate', +e.target.value)} />
        </label>
        <div className="row gap wrap">
          <SpeakBtn opts={{ lang: 'ja', text: 'こんにちは、はじめまして。' }} label="Test Japanese" slowToo={false} />
          <span className="hint">{jaVoice ? `Voice: ${jaVoice.name}${jaVoice.localService ? ' (offline)' : ' (online)'}` : 'No Japanese voice found. Add one in your device’s speech settings.'}</span>
        </div>
        <label className="toggle">
          <input type="checkbox" checked={st.approxIgboVoice} onChange={(e) => set('approxIgboVoice', e.target.checked)} /> Robot voice for Igbo words with no recording
        </label>
        <div className="hint">No sound on iPhone? Check the silent switch and the volume.</div>
        <div className="hint">
          No device ships a real Igbo voice yet. Native recordings (marked “native speaker”) always play first, then your Voice Bank, then this approximate voice, which gets vowels roughly right but not tones.
        </div>
        <div className="row gap">
          <Btn kind="soft" disabled={!st.approxIgboVoice} onClick={() => say({ lang: 'ig', text: 'Kedu ka ị mere? Aha m bụ Ada.' })}>
            <Bot size={18} /> Test robot Igbo
          </Btn>
          <small className="hint">{hasVoice('ig') ? 'Igbo voice found!' : `as “${igboRespell('Kedu ka ị mere?', 'it')}”`}</small>
        </div>
        <label className="toggle">
          <input type="checkbox" checked={st.sfx} onChange={(e) => set('sfx', e.target.checked)} /> Sound effects
        </label>
        <label className="toggle">
          <input type="checkbox" checked={st.reduceMotion} onChange={(e) => set('reduceMotion', e.target.checked)} /> Calmer animations
        </label>
      </Card>
      <Card>
        <b>Daily reminder</b>
        <div className="row gap wrap">
          <input type="time" className="input small" value={st.reminderTime} onChange={(e) => set('reminderTime', e.target.value)} />
          <Btn
            kind="soft"
            onClick={async () => {
              if ('Notification' in window) {
                const p = await Notification.requestPermission();
                if (p === 'granted') notify('Reminders are on. See you at practice time!');
              }
            }}
          >
            <Bell size={18} /> Allow notifications
          </Btn>
          <Btn kind="soft" disabled={!st.reminderTime} onClick={() => download('relingo-reminder.ics', icsFor(st.reminderTime), 'text/calendar')}>
            <CalendarPlus size={18} /> Add to my calendar
          </Btn>
        </div>
        <div className="hint">The app nudges you at this time while it’s open. For a reminder that always fires, add the daily event to your phone or PC calendar.</div>
      </Card>
      <Card>
        <b>Your data</b>
        <div className="hint">Everything is stored on this device only. Back it up to move to another device.</div>
        <div className="row gap wrap">
          <Btn kind="soft" onClick={() => download(`relingo-backup-${today()}.json`, exportState(), 'application/json')}>
            <Download size={18} /> Export backup
          </Btn>
          <label className="btn btn-soft filebtn">
            <Upload size={18} /> Import backup
            <input
              type="file"
              accept="application/json"
              hidden
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                try {
                  importState(await f.text());
                  alert('Backup restored.');
                } catch (err) {
                  alert('That file is not a Re:Lingo backup.');
                  void err;
                }
              }}
            />
          </label>
          <Btn
            kind="bad"
            onClick={() => {
              if (confirm('Erase all progress on this device? Voice Bank recordings are kept. This cannot be undone.')) resetAll();
            }}
          >
            Reset everything
          </Btn>
        </div>
      </Card>
      <Btn kind="ghost" onClick={() => go('about')}>
        <Info size={18} /> About the method & credits
      </Btn>
    </div>
  );
}

// ---------- About ----------

export function About({ onBack }: { onBack: () => void }) {
  const lang = useStore((s) => s.lang);
  const pack = PACKS[lang];
  const idx = indexPack(lang);
  return (
    <div className="screen about">
      <Header title="How Re:Lingo works" onBack={onBack} />
      <Card>
        <b>The 15-minute recipe</b>
        <ul>
          <li>
            <b>Spaced review (3 min).</b> Cards come back just before you would forget them (FSRS scheduler). Spacing and testing yourself beat re-reading by a wide margin in memory research going back to Ebbinghaus.
          </li>
          <li>
            <b>A few new items (3 min).</b> Each one is heard, said aloud and tested at once: retrieval right after learning locks it in.
          </li>
          <li>
            <b>Shadowing (3 min).</b> Listen only, listen and read, speak along, then record and compare, following Kadota & Tamai’s steps. Learners in Japanese courses report clear gains in listening and pronunciation.
          </li>
          <li>
            <b>Chat (3–4 min).</b> Speaking forces you to notice gaps (Swain’s output hypothesis). Pick a reply, then say it out loud.
          </li>
          <li>
            <b>Story or reading (2 min).</b> Easy, understandable input (Krashen’s i+1). Aim for texts where you know about 95% of words.
          </li>
          <li>
            <b>Check-in (1 min).</b> Rate how it felt and what was hard, so you can see patterns and aim your practice.
          </li>
        </ul>
        <p className="hint">Tone training for Igbo uses one clear speaker with picturable words and instant feedback, which research on tone learning (Dong et al., 2019) found transfers to new voices.</p>
      </Card>
      <Card>
        <b>{pack.name}: how this course works</b>
        <p className="hint">{pack.intro}</p>
        <ul>
          {pack.tips.map((t, i) => (
            <li key={i}>{t}</li>
          ))}
        </ul>
        <p className="hint">
          {pack.units.length} units · {pack.words.length} words · {pack.phrases.length} phrases · {pack.grammar.length} patterns · {pack.dialogues.length} chats · {pack.stories.length} stories · {pack.readings.length} readings
          {pack.kanji ? ` · ${pack.kanji.length} kanji · ${pack.kana?.length} kana` : ''}
          {idx ? '' : ''}
        </p>
      </Card>
      <Card>
        <b>Credits</b>
        <ul className="credits">
          <li>Igbo recordings: Chizoba Obasi, “Igbo Blind Spot Dataset” (CC BY 4.0). Some files are played in short segments.</li>
          <li>People pictures: “Adventurer” by Lisa Wischofsky via DiceBear (CC BY 4.0). Object pictures: Lucide icons (ISC).</li>
          <li>Stroke order: KanjiVG by Ulrich Apel (CC BY-SA 3.0), converted to a JSON file.</li>
          <li>Pitch accent: Kanjium by Uros O. (CC BY-SA 4.0), matched to the course words.</li>
          <li>Icons: Lucide (ISC).</li>
          <li>Spaced repetition: ts-fsrs by open-spaced-repetition (MIT).</li>
          <li>Fonts: Fredoka and Nunito (SIL Open Font License) via Fontsource.</li>
          <li>Animation: Motion (MIT). Confetti: canvas-confetti (ISC).</li>
          <li>Mascot “Lingo”, lessons, chats and stories: written for Re:Lingo.</li>
        </ul>
      </Card>
      <div className="center-col">
        <Mascot mood="happy" size={80} />
      </div>
    </div>
  );
}

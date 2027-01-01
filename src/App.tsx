import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { navState } from './lib/nav';
import { itemKey, PACKS } from './lib/packs';
import { Toast } from './components/ui';
import { Chart, Home, SettingsIcon, Target } from './components/Icon';
import { refreshBankKeys } from './lib/db';
import { notify } from './lib/notify';
import { sfx } from './lib/sfx';
import { getState, setState, today, useStore } from './lib/store';
import { Home as HomeScreen, Onboarding } from './screens/Home';
import { About, Settings, Stats, VoiceBank } from './screens/More';
import { ChatsList, Drill, KanaScreen, KanjiScreen, Library, NumberEars, PracticeHub, ReadingsList, StoriesList, PitchGame, ToneLab, WriteDrill } from './screens/Practice';
import { Session } from './screens/Session';
import { AudioLesson, ListeningLab } from './screens/Listen';

type Tab = 'home' | 'practice' | 'stats' | 'settings';

export default function App() {
  const onboarded = useStore((s) => s.onboarded);
  const lang = useStore((s) => s.lang);
  const reduce = useStore((s) => s.settings.reduceMotion);
  const [tab, setTab] = useState<Tab>('home');
  const [screen, setScreen] = useState<string | null>(null);
  const [drill, setDrill] = useState<{ keys: string[]; title: string } | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    // Long listening clips used to be flashcards; drop their old review cards so they don't stay due.
    const stale = (['ig', 'ja'] as const).flatMap((l) => PACKS[l].phrases.filter((p) => p.tags.includes('listening')).map((p) => itemKey(l, 'p', p.id)));
    if (stale.some((k) => getState().cards[k]))
      setState((s) => {
        for (const k of stale) delete s.cards[k];
      });
    refreshBankKeys();
    const t = (e: Event) => {
      setToast((e as CustomEvent<string>).detail);
      window.setTimeout(() => setToast(null), 6000);
    };
    window.addEventListener('relingo:toast', t);
    return () => window.removeEventListener('relingo:toast', t);
  }, []);

  // Daily reminder while the app is open.
  useEffect(() => {
    const t = window.setInterval(() => {
      const s = getState();
      const rt = s.settings.reminderTime;
      if (!rt) return;
      const [h, m] = rt.split(':').map(Number);
      const now = new Date();
      const key = 'relingo.reminded.' + today();
      if (now.getHours() * 60 + now.getMinutes() >= h * 60 + m && !s.minutesByDate[today()] && !localStorage.getItem(key)) {
        localStorage.setItem(key, '1');
        setToast('Practice time! One session keeps the streak alive.');
        notify('Fifteen minutes? Your streak is waiting.');
        window.setTimeout(() => setToast(null), 5000);
      }
    }, 30000);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', reduce);
  }, [reduce]);

  // A small history stack so the phone's Back button steps back through screens inside the app.
  const nav = useRef({ screen, tab });
  nav.current = { screen, tab };
  const stack = useRef<{ tab: Tab; screen: string | null }[]>([]);
  const jumping = useRef(false); // going straight home: one popstate for several entries
  const leaving = useRef(false); // a finished session closing itself
  const popped = useRef(false); // Back was pressed in a session: its history entry is already gone
  useEffect(() => {
    const onPop = () => {
      // A pop-up sheet handles its own Back, and a sheet closing itself removes its entry.
      if (navState.ignorePops > 0) {
        navState.ignorePops--;
        return;
      }
      if (navState.sheets > 0) return;
      const { screen: sc } = nav.current;
      if (jumping.current) {
        jumping.current = false;
        stack.current = [];
        setScreen(null);
        setTab('home');
        return;
      }
      if (sc === 'session' && !leaving.current) {
        // The session asks before leaving (unless it's finished) and puts its entry back if you stay.
        popped.current = true;
        window.dispatchEvent(new Event('relingo:leave-session')); // runs synchronously
        popped.current = false;
        return;
      }
      leaving.current = false;
      const prev = stack.current.pop() ?? { tab: 'home' as Tab, screen: null };
      setTab(prev.tab);
      setScreen(prev.screen);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  if (!onboarded) return <Onboarding />;

  const open = (t: Tab, sc: string | null) => {
    const cur = nav.current;
    if (cur.tab === t && cur.screen === sc) return;
    stack.current.push({ tab: cur.tab, screen: cur.screen });
    history.pushState({ relingo: sc ?? t }, '');
    setTab(t);
    setScreen(sc);
  };
  const go = (s: string) => {
    if (s === 'home') {
      if (stack.current.length) {
        jumping.current = true;
        history.go(-stack.current.length);
      } else {
        setScreen(null);
        setTab('home');
      }
    } else if (s === 'practice' || s === 'stats' || s === 'settings') open(s, null);
    else open(tab, s);
  };
  const back = () => (stack.current.length ? history.back() : setScreen(null));
  const leaveSession = () => {
    if (popped.current) {
      popped.current = false;
      const prev = stack.current.pop() ?? { tab: 'home' as Tab, screen: null };
      setTab(prev.tab);
      setScreen(prev.screen);
    } else if (stack.current.length) {
      leaving.current = true;
      history.back();
    } else {
      setScreen(null);
      setTab('home');
    }
  };

  const sub = (() => {
    switch (screen) {
      case 'session':
        return <Session key={lang} lang={lang} onExit={leaveSession} />;
      case 'kana':
        return <KanaScreen onBack={back} onDrill={(keys, title) => (setDrill({ keys, title }), open(tab, 'drill'))} />;
      case 'kanji':
        return <KanjiScreen onBack={back} onDrill={(keys, title) => (setDrill({ keys, title }), open(tab, 'drill'))} />;
      case 'writing':
        return <WriteDrill onBack={back} />;
      case 'drill':
        return <Drill key={drill?.title ?? 'd'} lang={lang} keys={drill?.keys} title={drill?.title} onBack={() => (setDrill(null), back())} />;
      case 'tones':
        return <ToneLab onBack={back} />;
      case 'pitch':
        return <PitchGame onBack={back} />;
      case 'numbers':
        return <NumberEars onBack={back} />;
      case 'chats':
        return <ChatsList lang={lang} onBack={back} />;
      case 'stories':
        return <StoriesList lang={lang} onBack={back} />;
      case 'readings':
        return <ReadingsList lang={lang} onBack={back} />;
      case 'library':
        return <Library lang={lang} onBack={back} />;
      case 'voicebank':
        return <VoiceBank lang={lang} onBack={back} />;
      case 'listening':
        return <ListeningLab onBack={back} />;
      case 'audiolesson':
        return <AudioLesson key={lang} lang={lang} onBack={back} />;
      case 'about':
        return <About onBack={back} />;
      default:
        return null;
    }
  })();

  const main =
    tab === 'home' ? <HomeScreen go={go} /> : tab === 'practice' ? <PracticeHub lang={lang} go={go} /> : tab === 'stats' ? <Stats /> : <Settings go={go} />;

  return (
    <MotionConfig reducedMotion={reduce ? 'always' : 'user'}>
    <div className={`app lang-theme-${lang}`}>
      <div className="bg-blobs" aria-hidden>
        <span />
        <span />
        <span />
      </div>
      <AnimatePresence mode="wait">
        <motion.main
          key={(screen ?? tab) + lang}
          className="main"
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -16, scale: 0.98 }}
          transition={{ type: 'spring', stiffness: 260, damping: 26 }}
        >
          {sub ?? main}
        </motion.main>
      </AnimatePresence>
      {screen !== 'session' && (
        <nav className="nav">
          {(
            [
              ['home', Home, 'Home'],
              ['practice', Target, 'Practice'],
              ['stats', Chart, 'Progress'],
              ['settings', SettingsIcon, 'Settings'],
            ] as [Tab, typeof Home, string][]
          ).map(([t, Ic, l]) => (
            <motion.button
              key={t}
              className={`nav-btn ${tab === t && !screen ? 'on' : ''}`}
              whileTap={{ scale: 0.85 }}
              onClick={() => {
                sfx.tap();
                go(t);
              }}
            >
              <Ic size={24} strokeWidth={2.2} />
              <small>{l}</small>
              {tab === t && !screen && <motion.span layoutId="navdot" className="nav-dot" />}
            </motion.button>
          ))}
        </nav>
      )}
      <Toast msg={toast} />
    </div>
    </MotionConfig>
  );
}

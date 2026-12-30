import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { Toast } from './components/ui';
import { Chart, Home, SettingsIcon, Target } from './components/Icon';
import { refreshBankKeys } from './lib/db';
import { notify } from './lib/notify';
import { sfx } from './lib/sfx';
import { getState, today, useStore } from './lib/store';
import { Home as HomeScreen, Onboarding } from './screens/Home';
import { About, Settings, Stats, VoiceBank } from './screens/More';
import { ChatsList, Drill, KanaScreen, KanjiScreen, Library, NumberEars, PracticeHub, ReadingsList, StoriesList, ToneLab, WriteDrill } from './screens/Practice';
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

  const nav = useRef({ screen, tab });
  nav.current = { screen, tab };
  useEffect(() => {
    const onPop = () => {
      const { screen: sc, tab: tb } = nav.current;
      if (sc === 'session') {
        if (!confirm('End this session early? Your progress so far is saved.')) {
          history.pushState({ relingo: 'session' }, '');
          return;
        }
        window.dispatchEvent(new Event('relingo:leave-session'));
        return;
      }
      if (sc) setScreen(null);
      else if (tb !== 'home') setTab('home');
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  if (!onboarded) return <Onboarding />;

  // Each screen or tab you open adds a history entry, so the phone's Back button steps back inside the app.
  const go = (s: string) => {
    if (s === 'home' || s === 'practice' || s === 'stats' || s === 'settings') {
      if (s !== 'home' && tab === 'home' && !screen) history.pushState({ relingo: s }, '');
      setScreen(null);
      setTab(s);
    } else {
      if (!screen) history.pushState({ relingo: s }, '');
      setScreen(s);
    }
  };
  const back = () => setScreen(null);

  const sub = (() => {
    switch (screen) {
      case 'session':
        return <Session key={lang} lang={lang} onExit={() => (setScreen(null), setTab('home'))} />;
      case 'kana':
        return <KanaScreen onBack={back} onDrill={(keys, title) => (setDrill({ keys, title }), setScreen('drill'))} />;
      case 'kanji':
        return <KanjiScreen onBack={back} onDrill={(keys, title) => (setDrill({ keys, title }), setScreen('drill'))} />;
      case 'writing':
        return <WriteDrill onBack={back} />;
      case 'drill':
        return <Drill key={drill?.title ?? 'd'} lang={lang} keys={drill?.keys} title={drill?.title} onBack={() => (setDrill(null), back())} />;
      case 'tones':
        return <ToneLab onBack={back} />;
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

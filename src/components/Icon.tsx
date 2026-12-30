// Line icons from Lucide (ISC licence). The app uses these instead of emoji characters.
export {
  ArrowLeft,
  ArrowRight,
  Award,
  BarChart3 as Chart,
  Bell,
  BookOpen,
  Bot,
  CalendarPlus,
  Check,
  CheckCircle2,
  Clock,
  Download,
  Ear,
  Eye,
  Flame,
  Footprints,
  Hash,
  Headphones,
  Home,
  Info,
  Languages,
  Layers,
  Library as LibraryIcon,
  Lightbulb,
  ListMusic,
  MessageCircle,
  Mic,
  Music,
  Pause,
  PenLine,
  Play,
  Repeat,
  RotateCcw,
  ScrollText,
  Send,
  Settings as SettingsIcon,
  Smartphone,
  Snail,
  Sparkles,
  Square,
  Star,
  Target,
  Timer,
  Trash2,
  Trophy,
  Upload,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';

/** Simple drawn flags for the two course languages. */
export function Flag({ lang, size = 20 }: { lang: 'ig' | 'ja'; size?: number }) {
  const h = Math.round(size * 0.7);
  return lang === 'ig' ? (
    <svg width={size} height={h} viewBox="0 0 30 21" aria-label="Nigeria" className="flag-svg">
      <rect width="10" height="21" fill="#008751" />
      <rect x="10" width="10" height="21" fill="#fff" />
      <rect x="20" width="10" height="21" fill="#008751" />
    </svg>
  ) : (
    <svg width={size} height={h} viewBox="0 0 30 21" aria-label="Japan" className="flag-svg">
      <rect width="30" height="21" fill="#fff" />
      <circle cx="15" cy="10.5" r="6" fill="#bc002d" />
    </svg>
  );
}

/** A drawn face for the check-in, from 1 (rough) to 5 (great). */
export function MoodFace({ v, size = 40 }: { v: number; size?: number }) {
  const fills = ['#8a7cff', '#ff8a8a', '#ffb36b', '#ffd84d', '#9ff0a0', '#6be3ff'];
  const mouth = [
    '',
    'M12 29 Q20 22 28 29', // rough: frown
    'M13 27 Q20 25 27 27', // meh: slight frown
    'M13 26 L27 26', // ok: flat
    'M12 24 Q20 31 28 24', // good: smile
    'M11 23 Q20 35 29 23 Z', // great: open grin
  ][v];
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" className="mood-face">
      <circle cx="20" cy="20" r="18" fill={fills[v] ?? fills[3]} stroke="#2a1660" strokeWidth="2" />
      {v === 1 ? (
        <>
          <path d="M11 15 L17 17 M29 15 L23 17" stroke="#2a1660" strokeWidth="2.4" strokeLinecap="round" />
        </>
      ) : v === 5 ? (
        <>
          <path d="M11 17 Q14 12 17 17 M23 17 Q26 12 29 17" stroke="#2a1660" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="14" cy="16" r="2.4" fill="#2a1660" />
          <circle cx="26" cy="16" r="2.4" fill="#2a1660" />
        </>
      )}
      <path d={mouth} stroke="#2a1660" strokeWidth="2.4" fill={v === 5 ? '#2a1660' : 'none'} strokeLinecap="round" />
    </svg>
  );
}

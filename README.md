# Re:Lingo

Fifteen bouncy minutes a day of **Igbo** and **Japanese**. Listen, shadow, chat and read. Installable, and works offline on phone and PC.

![Re:Lingo icon](public/icons/icon-192.png)

## What's inside

- **15-minute sessions** with a timer and seven parts: spaced review → new words in groups of 3 → listen & shadow → chat role-play → picture story or reading → quick recap of today's new words → check-in (mood, what felt hard, notes). Time per part differs by language: Igbo leans on listening, Japanese on reading. Session length can be 5–30 minutes.
- **Spaced repetition** with the FSRS algorithm ([ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs)). Missed cards come back later in the same review.
- **Igbo (ear first)**: 12 units, 178 words, 113 phrases, 16 grammar patterns, 8 branching chats, 8 picture stories (the first ones use only words already taught, later ones gloss the rest; each new story is heard on three days), 4 readings. Every session opens its listening part with a real native recording: gist, words you hear, then shadowing. Stories play sound before text. A **Listening lab**, **Tone lab** (akwa: cloth / bed / crying) and **Number ears** game.
- **Japanese (kana → kanji → real reading)**: 20 units, all hiragana & katakana (227 entries incl. combos and loanword extensions) with a kana sprint, rule cards for dakuten and small kana, and 108 real kana words to read as soon as their kana are known; 164 N5–N4 kanji with memory hooks; **stroke-order tracing** for kana and kanji (KanjiVG); **pitch-accent lines** and a **Pitch ear** game (Kanjium); 300 words, 161 phrases, 42 grammar points (N5→N3), 10 chats, 6 stories, 19 graded readings from kana-only to no-furigana, furigana inside notes too.
- **Hints in English, Mixed or Immersion** mode, furigana on / auto (hides on kanji you know) / off, romaji on / auto (only on kana you can't read yet) / off.
- **Sound everywhere**: native clips first, then your **Voice Bank** (record family or friends saying any word or phrase, stored on the device), then the device's Japanese voice, or an opt-in approximate “robot” voice for Igbo.
- **Record & compare**: record yourself and play the model and your take back to back. Optional online pronunciation check for Japanese (browser speech recognition).
- **Check-ins & progress**: streaks, XP, daily goal, 4-week chart, mood history, what has felt hard, badges, daily reminder (in-app notification and a calendar `.ics` file), backup export/import.
- **PWA**: installable, all lessons, audio, pictures and fonts are precached for offline use. No emoji in the interface: Lucide line icons and drawn pictures (DiceBear “Adventurer” people).
- **Accessible**: works with the keyboard and screen readers, the phone's Back button steps back through screens, and the reduce-motion setting is respected.

## The method

See [docs/RESEARCH.md](docs/RESEARCH.md) for the research behind the session design.

## Run it

```bash
npm install
npm run dev      # local dev server
npm run build    # production build in dist/
```

## Hosting

- **GitHub Pages**: `.github/workflows/pages.yml` builds and deploys on every push to `main`. In the repo's Settings → Pages, set Source to “GitHub Actions” (Pages on a free plan needs the repo to be public).
- **Vercel / Netlify**: import the repo; the defaults (`npm run build`, output `dist`) work as is. The build uses relative paths, so any sub-path works too.

## Content

Course content lives in `src/content/ig/` and `src/content/ja/` and follows the schema in `src/content/types.ts`. Igbo text was written by an AI model and should be checked by a native speaker; see [docs/CONTENT-NOTES.md](docs/CONTENT-NOTES.md).

## Credits

See [CREDITS.md](CREDITS.md).

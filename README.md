# Re:Lingo

Fifteen bouncy minutes a day of **Igbo** and **Japanese**. Listen, shadow, chat and read. Installable, and works offline on phone and PC.

![Re:Lingo icon](public/icons/icon-192.png)

## What's inside

- **15-minute sessions** with a timer and six parts: spaced review → new words → listen & shadow → chat role-play → picture story or reading → check-in (mood, what felt hard, notes). Session length can be 5–30 minutes.
- **Spaced repetition** with the FSRS algorithm ([ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs)). Missed cards come back later in the same review.
- **Igbo (ear first)**: 12 units, 176 words, 113 phrases, 16 grammar patterns, 8 branching chats, 6 picture stories, 4 readings. Native recordings for greetings, numbers 1–10, introductions, proverbs and tone minimal pairs. A **Tone lab** (akwa: cloth / bed / crying ear game, with and without tones) and **Number ears** game.
- **Japanese (kana → kanji → real reading)**: 20 units, all hiragana & katakana (227 entries incl. combos and loanword extensions), 164 N5–N4 kanji with memory hooks, 300 words, 161 phrases, 42 grammar points (N5→N3), 10 chats, 6 stories, 15 graded readings from kana-only to no-furigana.
- **Hints in English, Mixed or Immersion** mode, furigana on / auto (hides on kanji you know) / off, romaji toggle.
- **Sound everywhere**: native clips first, then your **Voice Bank** (record family or friends saying any word or phrase, stored on the device), then the device's Japanese voice, or an opt-in approximate “robot” voice for Igbo.
- **Record & compare**: record yourself and play the model and your take back to back. Optional online pronunciation check for Japanese (browser speech recognition).
- **Check-ins & progress**: streaks, XP, daily goal, 4-week chart, mood history, what has felt hard, badges, daily reminder (in-app notification and a calendar `.ics` file), backup export/import.
- **PWA**: installable, all lessons, audio, sprites and fonts are precached for offline use.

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

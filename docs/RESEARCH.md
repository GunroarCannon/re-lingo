# How Re:Lingo's 15-minute session is built

Short daily sessions beat long weekly ones, and each part of a Re:Lingo session leans on one well-replicated finding.

| Part | Default time | Why |
|---|---|---|
| Warm-up review | 3 min | **Spacing + retrieval practice.** Spreading reviews over days, and testing yourself rather than re-reading, gives much better long-term retention for the same study time (Ebbinghaus 1885; Cepeda et al. 2006; Karpicke & Roediger 2008). Re:Lingo schedules cards with FSRS, tuned for 90% recall. |
| New words | 3 min | A handful of items (default 7), each **heard, said aloud and tested at once**. The first test right after learning starts the spacing clock. |
| Listen & shadow | 3 min | **Shadowing** in the steps of Kadota & Tamai (2004): listen without text → listen with text → speak along → record and compare. In a semester study of Japanese learners (Sumiyoshi & Svetanant 2017) most learners reported better listening and pronunciation; they asked for slower audio and quick feedback, so every line has a 🐢 slow button and instant model-vs-you playback. |
| Chat | 3–4 min | **Output** (Swain 1985): having to produce language exposes gaps that listening hides. You pick a reply, get feedback on politeness and meaning, then say it aloud. |
| Story / reading | 2 min | **Comprehensible input** (Krashen's i+1). Picture stories and graded readers aim for texts where ~95% of words are known (Nation 2001), with tap-to-translate words. |
| Check-in | 1 min | Mood, what felt hard, a note to future you. Over time the Progress tab shows patterns (e.g. “tones felt hard 4×”). |

## Igbo: ear first

- Igbo is tonal: **àkwà** bed, **ákwà** cloth, **ákwá** crying, **àkwá** egg. Everyday writing drops tone marks, so the ear has to learn them.
- In tone-training research (Dong, Clayards, Brown & Wonnacott 2019, PeerJ), English speakers trained on **one clear talker** with picturable words and immediate feedback improved, and the gains carried over to new voices. Re:Lingo's Tone lab and Number ears follow that design with one native speaker's recordings.
- No browser has an Igbo voice. Re:Lingo therefore plays: native recordings → your **Voice Bank** (people around you) → an opt-in approximate voice, clearly labelled.

## Japanese: kana → kanji → real reading

- Units 1–4 teach hiragana in batches inside real words, 5–6 katakana with loanwords, then 8–12 kanji per unit built from parts with memory hooks.
- Furigana can be **on**, **auto** (hidden over kanji you have reviewed well) or **off**, so reading support fades as you improve. Graded readings go from kana-only (level 1) to no furigana (level 5).

## Sources

- Hermann Ebbinghaus (1885), *Über das Gedächtnis*.
- Cepeda et al. (2006), Distributed practice in verbal recall tasks, *Psychological Bulletin*.
- Karpicke & Roediger (2008), The critical importance of retrieval for learning, *Science*.
- Swain (1985), Communicative competence: some roles of comprehensible input and output.
- Krashen (1982), *Principles and Practice in Second Language Acquisition*.
- Nation (2001), *Learning Vocabulary in Another Language*.
- Kadota & Tamai (2004), shadowing procedure, as summarised in [Sumiyoshi & Svetanant (2017)](https://link.springer.com/content/pdf/10.1186/s40862-017-0039-6.pdf).
- [Dong et al. (2019)](https://pmc.ncbi.nlm.nih.gov/articles/PMC6690337), talker variability in tone training, *PeerJ* 7:e7191.
- [Shadowing: what is it? (RELC Journal)](https://journals.sagepub.com/doi/10.1177/0033688218771380).
- Overview: [The science of language learning](https://dev.to/pocket_linguist/the-science-of-language-learning-what-research-actually-says-1a93).

## Open-source projects looked at

[Forgua](https://github.com/taaddde/Forgua) (offline PWA), [KanaSRS](https://github.com/Lucas-Curran/KanaSRS), [type-kana](https://github.com/furudean/type-kana), [KanjiSchool](https://github.com/Lemmmy/KanjiSchool), [ShiraKamiSRS](https://github.com/BeMacized/ShiraKamiSRS), [flashcards-pwa](https://github.com/Malwine/flashcards-pwa). Re:Lingo reuses ts-fsrs for scheduling; no code was copied from the others.

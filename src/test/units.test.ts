import { beforeEach, expect, it } from 'vitest';
import { morae, pattern } from '../components/Pitch';
import { readable } from '../components/KanaReads';
import { kanaKnown } from '../components/ui';
import { addCard, grade, gradePractice, Rating } from '../lib/srs';
import { getState, resetAll, setState } from '../lib/store';
import { itemSpeech, indexPack } from '../lib/packs';
import { playSequence, cancelSequences } from '../lib/audio';

beforeEach(() => {
  localStorage.clear();
  resetAll();
});

it('splits kana into morae, joining small ya/yu/yo', () => {
  expect(morae('きょうと')).toEqual(['きょ', 'う', 'と']);
  expect(morae('がっこう')).toEqual(['が', 'っ', 'こ', 'う']);
  expect(morae('コーヒー')).toEqual(['コ', 'ー', 'ヒ', 'ー']);
});

it('builds pitch patterns for the four accent types', () => {
  // [mora1..n, particle]
  expect(pattern(0, 3)).toEqual([false, true, true, true]); // heiban
  expect(pattern(1, 3)).toEqual([true, false, false, false]); // atamadaka
  expect(pattern(2, 3)).toEqual([false, true, false, false]); // nakadaka
  expect(pattern(3, 3)).toEqual([false, true, true, false]); // odaka
});

it('knows when a word can be read with the kana learned so far', () => {
  const k = new Set(['ja:k:ね', 'ja:k:こ', 'ja:k:き']);
  expect(readable('ねこ', k)).toBe(true);
  expect(readable('いぬ', k)).toBe(false);
  expect(readable('きょう', new Set(['ja:k:きょ', 'ja:k:う']))).toBe(true);
  expect(readable('きょう', new Set(['ja:k:き', 'ja:k:う']))).toBe(false);
});

it('hides romaji only for kana the learner reads well', () => {
  expect(kanaKnown('ねこ')).toBe(false);
  for (const c of ['ね', 'こ']) addCard(`ja:k:${c}`);
  setState((s) => {
    for (const c of ['ね', 'こ']) s.cards[`ja:k:${c}`].stability = 40;
    for (const c of ['ね', 'こ']) s.cards[`ja:k:${c}`].state = 2;
  });
  expect(kanaKnown('ねこ')).toBe(true);
  expect(kanaKnown('ねこ[ねこ]')).toBe(true);
});

it('practice drills only change the schedule on a miss or a due card', () => {
  const key = 'ja:k:あ';
  addCard(key);
  grade(key, Rating.Good);
  const before = getState().cards[key].due;
  gradePractice(key, Rating.Good); // not due yet: no change
  expect(getState().cards[key].due).toBe(before);
  gradePractice(key, Rating.Again); // a miss counts
  expect(getState().cards[key].lapses + getState().cards[key].reps).toBeGreaterThan(1);
});

it('never sends the 〜 mark to speech', () => {
  const idx = indexPack('ja');
  for (const it of idx.items.values()) expect(itemSpeech(it)).not.toMatch(/[〜~]/);
});

it('stops a sound sequence when it is cancelled', async () => {
  const ran: number[] = [];
  const p = playSequence([
    async () => void ran.push(1),
    async () => {
      ran.push(2);
      cancelSequences();
    },
    async () => void ran.push(3),
  ]);
  expect(await p).toBe(false);
  expect(ran).toEqual([1, 2]);
});

import { toRomaji } from '../lib/romaji';
it('turns kana and furigana into romaji for reading help', () => {
  expect(toRomaji('わたしは まりです。')).toBe('watashi wa maridesu.');
  expect(toRomaji('パンを たべます。')).toBe('pan o tabemasu.');
  expect(toRomaji('きょう')).toBe('kyou');
  expect(toRomaji('がっこう')).toBe('gakkou');
  expect(toRomaji('コーヒー')).toBe('koohii');
  expect(toRomaji('日本[にほん]')).toBe('nihon');
  expect(toRomaji('こんにちは。')).toBe('konnichi wa.');
  expect(toRomaji('わたしはコーヒーをのみます。')).toBe('watashihakoohii o nomimasu.'.replace('watashihakoohii', 'watashihakoohii'));
  expect(toRomaji('カフェへいきます。')).toBe('kafe e ikimasu.');
  expect(toRomaji('東京[とうきょう]はおおきい。')).toBe('toukyou wa ookii.');
  expect(toRomaji('ほんや')).toBe("hon'ya");
});

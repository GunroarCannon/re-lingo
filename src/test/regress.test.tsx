import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { QuizCard } from '../components/Quiz';
import { SpeakBtn } from '../components/ui';
import { indexPack } from '../lib/packs';
import { addCard } from '../lib/srs';
import { resetAll } from '../lib/store';

afterEach(() => cleanup());

it('does not crash when the device has no voices', async () => {
  const ss = (globalThis as unknown as { speechSynthesis: { getVoices: () => unknown[] } }).speechSynthesis;
  const old = ss.getVoices;
  ss.getVoices = () => [];
  try {
    render(<SpeakBtn opts={{ lang: 'ja', text: 'ねこ' }} auto />);
    await act(async () => void (await new Promise((r) => setTimeout(r, 800))));
    expect(document.querySelector('.speak-btn')).toBeTruthy();
  } finally {
    ss.getVoices = old;
  }
});

it('keeps the same word in a kanji-reading question after answering, with one right option', async () => {
  localStorage.clear();
  resetAll();
  const it0 = indexPack('ja').items.get('ja:j:一')!;
  addCard(it0.key);
  render(<QuizCard lang="ja" item={it0} mode="kanjiReading" onAnswer={() => {}} />);
  const before = document.querySelector('.kana-big')!.textContent;
  const labels = [...document.querySelectorAll('.opt')].map((b) => b.textContent);
  expect(new Set(labels).size).toBe(labels.length);
  const right = [...document.querySelectorAll('.opt')].find((b) => b.textContent && it0.kind === 'j' && it0.data.examples.some((e) => e.reading === b.textContent))!;
  await act(async () => void fireEvent.click(right));
  expect(document.querySelector('.kana-big')!.textContent).toBe(before);
  expect(screen.getAllByRole('button').filter((b) => b.classList.contains('right')).length).toBe(1);
});

it('plays the pitch ear game to the end with one right answer each time', async () => {
  localStorage.clear();
  resetAll();
  const { PitchGame } = await import('../screens/Practice');
  render(<PitchGame onBack={() => {}} />);
  for (let i = 0; i < 8; i++) {
    const opts = [...document.querySelectorAll('.pitch-opt')];
    expect(opts.length).toBeGreaterThanOrEqual(2);
    await act(async () => void fireEvent.click(opts[0]));
    expect(document.querySelectorAll('.pitch-opt.right').length).toBe(1);
    await act(async () => void fireEvent.click(screen.getByText(/^Next →$/)));
  }
  expect(screen.getByText(/of 8 right/)).toBeTruthy();
});

it('keeps a saved session per language, and reads the old single key for its own language only', async () => {
  localStorage.clear();
  resetAll();
  const { hasResumable } = await import('../screens/Session');
  const { today } = await import('../lib/store');
  const saved = (lang: string) => JSON.stringify({ date: today(), lang, stepIdx: 2, elapsed: 200, stats: { correct: 0, total: 0, xp: 0, learned: 0 }, logged: 3 });
  localStorage.setItem('relingo.session', saved('ig'));
  expect(hasResumable('ig')).toBe(true);
  expect(hasResumable('ja')).toBe(false);
  localStorage.setItem('relingo.session.ja', saved('ja'));
  expect(hasResumable('ja')).toBe(true);
  expect(hasResumable('ig')).toBe(true);
});

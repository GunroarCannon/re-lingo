import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import App from '../App';
import { resetAll, getState } from '../lib/store';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function clickText(re: RegExp) {
  const el = await screen.findByText(re, {}, { timeout: 4000 });
  await act(async () => {
    fireEvent.click(el.closest('button') ?? el);
    await sleep(30);
  });
}

/** Click through whatever the session shows until the check-in. */
async function walkSession(maxClicks = 400) {
  const order = [/^Start$/, /^Start fresh$/, /I said it/, /Let’s learn/, /Makes sense/, /Got it →/, /Continue →/, /^Send$/, /^Done$/, /Next part →/, /Next line →/, /Next page →/, /Quick quiz/, /Check understanding/, /^Next →$/, /^Next: /, /^Check$/, /^Done reading/, /^Got the rule/, /^Finish$/];
  for (let i = 0; i < maxClicks; i++) {
    if (screen.queryByText(/How did that feel/)) return true;
    // quiz options: answer the first one
    const opt = document.querySelector('.opt:not(.right):not(.wrong):not(.dim)') as HTMLElement | null;
    // Chat replies are shuffled, so try them in turn.
    const chatChoices = [...document.querySelectorAll('.choice-main')] as HTMLElement[];
    const chatChoice = chatChoices.length ? chatChoices[i % chatChoices.length] : null;
    let clicked = false;
    for (const re of order) {
      const els = screen.queryAllByText(re);
      const btn = els.map((e) => e.closest('button')).find((b) => b && !(b as HTMLButtonElement).disabled);
      if (btn) {
        await act(async () => {
          fireEvent.click(btn);
          await sleep(20);
        });
        clicked = true;
        break;
      }
    }
    if (!clicked && opt && !document.querySelector('.q-after')) {
      await act(async () => {
        fireEvent.click(opt);
        await sleep(20);
      });
      clicked = true;
    }
    if (!clicked && chatChoice) {
      await act(async () => {
        fireEvent.click(chatChoice);
        await sleep(20);
      });
      clicked = true;
    }
    if (!clicked && screen.queryAllByText(/Show answer/).length) {
      await clickText(/Show answer/);
      await clickText(/^Good$/);
      clicked = true;
    }
    if (!clicked) await act(async () => void (await sleep(300)));
  }
  console.log('STUCK at', document.querySelector('.step-head')?.textContent, '| buttons:', [...document.querySelectorAll('button')].map((b) => b.textContent?.slice(0, 30)).join(' / '));
  return false;
}

describe('Re:Lingo app', () => {
  afterEach(() => cleanup());
  beforeEach(() => {
    localStorage.clear();
    resetAll();
  });
  for (const lang of ['Japanese', 'Igbo']) {
    it(`onboards and runs a full ${lang} session`, async () => {
      render(<App />);
      await clickText(/Let’s go/);
      await clickText(new RegExp(`^${lang}$`));
      await clickText(/^Next →$/);
      await clickText(/Start learning/);
      expect(await screen.findByText(/minute session/)).toBeTruthy();
      await clickText(/minute session/);
      const ok = await walkSession();
      expect(ok).toBe(true);
      await clickText(/Good$/);
      await clickText(/Save check-in/);
      expect(await screen.findByText(/Session done/)).toBeTruthy();
      const s = getState();
      expect(s.checkins.length).toBe(1);
      expect(s.streak).toBe(1);
      const l = lang === 'Japanese' ? 'ja' : 'ig';
      expect(s.progress[l].introduced.length).toBeGreaterThan(3);
      await clickText(/Back home/);
      // a second session should now have reviews
      await clickText(/minute session/);
      expect(await walkSession()).toBe(true);
    });
  }

  it('teaches dakuten as one rule card, then quizzes them', async () => {
    render(<App />);
    await clickText(/Let’s go/);
    await clickText(/^Japanese$/);
    await clickText(/^Next →$/);
    await clickText(/Start learning/);
    // Pretend units 1 to 3 (all basic hiragana) are done, so the dakuten unit is next.
    const { indexPack } = await import('../lib/packs');
    const { setState } = await import('../lib/store');
    const idx = indexPack('ja');
    const keys = idx.pack.units.slice(0, 3).flatMap((u) => idx.unitItems.get(u.id) ?? []);
    const { addCard } = await import('../lib/srs');
    await act(async () => {
      keys.forEach((k) => addCard(k));
      setState((st) => {
        for (const k of keys) st.cards[k].due = new Date(Date.now() + 86400000 * 5).toISOString();
        st.progress.ja.introduced = keys;
        st.progress.ja.unit = 3;
        st.progress.ja.doneStories = idx.pack.units.slice(0, 3).flatMap((u) => (u.story ? [u.story] : []));
        st.progress.ja.doneReadings = idx.pack.units.slice(0, 3).flatMap((u) => (u.reading ? [u.reading] : []));
        st.progress.ja.doneDialogues = idx.pack.units.slice(0, 3).flatMap((u) => (u.dialogue ? [u.dialogue] : []));
      });
    });
    await clickText(/minute session/);
    expect(await walkSession()).toBe(true);
    const intro = getState().progress.ja.introduced;
    expect(intro).toContain('ja:rule:dakuten');
    expect(intro.some((k) => k === 'ja:k:が')).toBe(true);
  });

  it('opens every practice screen', async () => {
    render(<App />);
    await clickText(/Let’s go/);
    await clickText(/^Japanese$/);
    await clickText(/^Next →$/);
    await clickText(/Start learning/);
    for (const [tab, tiles] of [
      ['Practice', ['Audio lesson', 'Kana', 'Kanji', 'Pitch ear', 'Writing', 'Graded reading', 'Chats', 'Stories', 'Phrasebook', 'Voice Bank']],
    ] as [string, string[]][]) {
      for (const t of tiles) {
        await clickText(new RegExp(`^${tab}$`));
        await clickText(new RegExp(`^${t}$`));
        await act(async () => void (await sleep(50)));
        expect(document.querySelector('.screen')).toBeTruthy();
      }
    }
    // Igbo-only screens
    await clickText(/^Home$/);
    await clickText(/^Igbo$/);
    for (const t of ['Listening lab', 'Tone lab', 'Number ears', 'Audio lesson']) {
      await clickText(/^Practice$/);
      await clickText(new RegExp(`^${t}$`));
      await act(async () => void (await sleep(50)));
      expect(document.querySelector('.screen')).toBeTruthy();
    }
    await clickText(/^Progress$/);
    await clickText(/^Settings$/);
    await clickText(/About the method/);
    expect(await screen.findByText(/15-minute recipe/)).toBeTruthy();
  });
});

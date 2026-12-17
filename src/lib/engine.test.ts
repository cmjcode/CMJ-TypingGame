import { describe, expect, it } from 'vitest';
import {
  applyKeystroke,
  calculateStars,
  createSession,
  getExpectedChar,
  summarizeSession,
} from './engine';
import { LESSONS, LETTER_CUES } from './lessons';
import { getFingerForChar } from './keyboard';

describe('typing engine', () => {
  it('ignores modifier keys without counting mistakes', () => {
    const session = createSession(['cat']);
    const r1 = applyKeystroke(session, 'Shift', 1000);
    const r2 = applyKeystroke(r1.state, 'CapsLock', 1050);
    const r3 = applyKeystroke(r2.state, 'Meta', 1100);
    expect(r1.kind).toBe('ignored');
    expect(r2.kind).toBe('ignored');
    expect(r3.kind).toBe('ignored');
    expect(r3.state.mistakeCount).toBe(0);
    expect(getExpectedChar(r3.state)).toBe('c');
  });

  it('matches case-insensitively by default for kids', () => {
    let s = createSession(['hi']);
    const r1 = applyKeystroke(s, 'H', 1000);
    expect(r1.kind).toBe('correct');
    const r2 = applyKeystroke(r1.state, 'I', 1500);
    expect(r2.kind).toBe('lesson-complete');
    expect(r2.state.completed).toBe(true);
    expect(r2.state.bestStreak).toBe(2);
  });

  it('tracks mistakes, resets streak, and computes summary stars', () => {
    let s = createSession(['ab', 'cd']);
    s = applyKeystroke(s, 'a', 1000).state;
    const miss = applyKeystroke(s, 'z', 1500);
    expect(miss.kind).toBe('mistake');
    expect(miss.state.streak).toBe(0);
    expect(miss.state.mistakeCount).toBe(1);

    const pDone = applyKeystroke(miss.state, 'b', 2000);
    expect(pDone.kind).toBe('prompt-complete');
    expect(pDone.state.promptIndex).toBe(1);

    s = applyKeystroke(pDone.state, 'c', 2500).state;
    const allDone = applyKeystroke(s, 'd', 3000);
    expect(allDone.kind).toBe('lesson-complete');

    const summary = summarizeSession(allDone.state, 'cubs', 3000);
    expect(summary.accuracy).toBe(80);
    expect(summary.stars).toBe(2);
  });

  it('awards track-appropriate stars', () => {
    expect(calculateStars('cubs', 90, 2)).toBe(3);
    expect(calculateStars('explorers', 95, 12)).toBe(3);
    expect(calculateStars('cheetahs', 95, 18)).toBe(3);
    expect(calculateStars('cheetahs', 60, 5)).toBe(1);
  });
});

describe('bilingual curriculum & keyboard coverage', () => {
  it('has 18 lessons (6 per track) with valid EN and ID prompts', () => {
    expect(LESSONS).toHaveLength(18);
    const tracks = { cubs: 0, explorers: 0, cheetahs: 0 };
    for (const lesson of LESSONS) {
      tracks[lesson.track]++;
      expect(lesson.prompts.en.length).toBeGreaterThan(0);
      expect(lesson.prompts.id.length).toBeGreaterThan(0);
      for (const ch of [...lesson.prompts.en.join(''), ...lesson.prompts.id.join('')]) {
        expect(getFingerForChar(ch)).not.toBeNull();
      }
    }
    expect(tracks).toEqual({ cubs: 6, explorers: 6, cheetahs: 6 });
  });

  it('defines all 26 A-Z bilingual letter picture cues', () => {
    for (let code = 97; code <= 122; code++) {
      const ch = String.fromCharCode(code);
      expect(LETTER_CUES[ch]).toBeDefined();
      expect(LETTER_CUES[ch].word.en.length).toBeGreaterThan(0);
      expect(LETTER_CUES[ch].word.id.length).toBeGreaterThan(0);
    }
  });
});

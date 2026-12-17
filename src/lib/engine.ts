import type { TrackId } from './types';

export interface TypingSessionState {
  prompts: string[];
  promptIndex: number;
  charIndex: number;
  correctCount: number;
  mistakeCount: number;
  streak: number;
  bestStreak: number;
  startedAtMs: number | null;
  finishedAtMs: number | null;
  completed: boolean;
}

export interface KeystrokeOutcome {
  kind: 'ignored' | 'correct' | 'mistake' | 'prompt-complete' | 'lesson-complete';
  expectedChar: string | null;
  pressedKey: string;
  state: TypingSessionState;
}

export interface LessonSummary {
  accuracy: number;
  wpm: number;
  stars: number;
  bestStreak: number;
  totalChars: number;
}

const IGNORED_KEYS = new Set([
  'Shift',
  'Control',
  'Alt',
  'Meta',
  'CapsLock',
  'Tab',
  'Escape',
  'Backspace',
  'Delete',
  'Enter',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Home',
  'End',
  'PageUp',
  'PageDown',
  'Dead',
]);

export function createSession(prompts: string[]): TypingSessionState {
  return {
    prompts: prompts.filter((p) => p.length > 0),
    promptIndex: 0,
    charIndex: 0,
    correctCount: 0,
    mistakeCount: 0,
    streak: 0,
    bestStreak: 0,
    startedAtMs: null,
    finishedAtMs: null,
    completed: prompts.length === 0,
  };
}

export function getCurrentPrompt(state: TypingSessionState): string {
  return state.prompts[state.promptIndex] ?? '';
}

export function getExpectedChar(state: TypingSessionState): string | null {
  if (state.completed) return null;
  const prompt = getCurrentPrompt(state);
  return prompt[state.charIndex] ?? null;
}

export function getSessionProgressRatio(state: TypingSessionState): number {
  const totalChars = state.prompts.reduce((sum, p) => sum + p.length, 0);
  if (totalChars === 0) return 1;
  return Math.min(1, state.correctCount / totalChars);
}

export function isIgnoredKey(key: string): boolean {
  if (IGNORED_KEYS.has(key)) return true;
  if (key.startsWith('F') && key.length >= 2 && /^\d+$/.test(key.slice(1))) return true;
  return key.length !== 1;
}

export function applyKeystroke(
  state: TypingSessionState,
  key: string,
  nowMs: number,
  caseSensitive = false
): KeystrokeOutcome {
  if (state.completed || isIgnoredKey(key)) {
    return {
      kind: 'ignored',
      expectedChar: getExpectedChar(state),
      pressedKey: key,
      state,
    };
  }

  const expected = getExpectedChar(state);
  if (expected === null) {
    return { kind: 'ignored', expectedChar: null, pressedKey: key, state };
  }

  const startedAtMs = state.startedAtMs ?? nowMs;
  const isMatch = caseSensitive ? key === expected : key.toLowerCase() === expected.toLowerCase();

  if (!isMatch) {
    const next: TypingSessionState = {
      ...state,
      startedAtMs,
      mistakeCount: state.mistakeCount + 1,
      streak: 0,
    };
    return {
      kind: 'mistake',
      expectedChar: expected,
      pressedKey: key,
      state: next,
    };
  }

  const nextStreak = state.streak + 1;
  const nextBestStreak = Math.max(state.bestStreak, nextStreak);
  const nextCorrect = state.correctCount + 1;
  const currentPrompt = getCurrentPrompt(state);
  const nextCharIndex = state.charIndex + 1;

  if (nextCharIndex < currentPrompt.length) {
    const next: TypingSessionState = {
      ...state,
      startedAtMs,
      charIndex: nextCharIndex,
      correctCount: nextCorrect,
      streak: nextStreak,
      bestStreak: nextBestStreak,
    };
    return { kind: 'correct', expectedChar: expected, pressedKey: key, state: next };
  }

  const nextPromptIndex = state.promptIndex + 1;
  if (nextPromptIndex < state.prompts.length) {
    const next: TypingSessionState = {
      ...state,
      startedAtMs,
      promptIndex: nextPromptIndex,
      charIndex: 0,
      correctCount: nextCorrect,
      streak: nextStreak,
      bestStreak: nextBestStreak,
    };
    return { kind: 'prompt-complete', expectedChar: expected, pressedKey: key, state: next };
  }

  const next: TypingSessionState = {
    ...state,
    startedAtMs,
    finishedAtMs: nowMs,
    promptIndex: nextPromptIndex,
    charIndex: 0,
    correctCount: nextCorrect,
    streak: nextStreak,
    bestStreak: nextBestStreak,
    completed: true,
  };
  return { kind: 'lesson-complete', expectedChar: expected, pressedKey: key, state: next };
}

export function calculateAccuracy(correctCount: number, mistakeCount: number): number {
  const total = correctCount + mistakeCount;
  if (total === 0) return 100;
  return Math.round((correctCount / total) * 1000) / 10;
}

export function calculateWpm(correctCount: number, elapsedMs: number): number {
  if (correctCount === 0 || elapsedMs <= 0) return 0;
  const minutes = Math.max(elapsedMs / 60000, 1 / 60);
  const words = correctCount / 5;
  return Math.round(words / minutes);
}

export function calculateStars(track: TrackId, accuracy: number, wpm: number): number {
  if (track === 'cubs') {
    if (accuracy >= 88) return 3;
    if (accuracy >= 72) return 2;
    return 1;
  }
  if (track === 'explorers') {
    if (accuracy >= 92 && wpm >= 8) return 3;
    if (accuracy >= 78) return 2;
    return 1;
  }
  // Speedy Cheetahs
  if (accuracy >= 92 && wpm >= 14) return 3;
  if (accuracy >= 80 && wpm >= 8) return 2;
  return 1;
}

export function summarizeSession(state: TypingSessionState, track: TrackId, nowMs: number): LessonSummary {
  const accuracy = calculateAccuracy(state.correctCount, state.mistakeCount);
  const elapsedMs =
    state.startedAtMs !== null ? Math.max(1000, (state.finishedAtMs ?? nowMs) - state.startedAtMs) : 0;
  const wpm = calculateWpm(state.correctCount, elapsedMs);
  const stars = calculateStars(track, accuracy, wpm);
  return {
    accuracy,
    wpm,
    stars,
    bestStreak: state.bestStreak,
    totalChars: state.correctCount,
  };
}

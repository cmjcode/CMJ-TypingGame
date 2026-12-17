import { invoke } from '@tauri-apps/api/core';
import { HATS } from './i18n';
import type { HatId, Language, MascotId, PlayerProgress, SaveOutcome } from './types';

const LOCAL_KEY = 'CMJ-TypingGame-progress-v1';

export function defaultProgress(): PlayerProgress {
  return {
    selected_mascot: 'keycap',
    equipped_hat: null,
    unlocked_hats: [],
    language: 'en',
    sound_enabled: true,
    voice_enabled: true,
    lessons: {},
  };
}

export function isTauriRuntime(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

export function computeTotalStars(progress: PlayerProgress): number {
  return Object.values(progress.lessons).reduce((sum, rec) => sum + (rec.stars || 0), 0);
}

function readLocal(): PlayerProgress {
  if (typeof window === 'undefined') return defaultProgress();
  try {
    const raw = window.localStorage.getItem(LOCAL_KEY);
    if (!raw) return defaultProgress();
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    return { ...defaultProgress(), ...parsed, lessons: parsed.lessons ?? {} };
  } catch {
    return defaultProgress();
  }
}

function writeLocal(progress: PlayerProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCAL_KEY, JSON.stringify(progress));
  } catch {
    // ignore quota errors in dev fallback
  }
}

export async function loadProgress(): Promise<PlayerProgress> {
  if (isTauriRuntime()) {
    return invoke<PlayerProgress>('load_progress');
  }
  return readLocal();
}

export async function saveLessonResult(
  lessonId: string,
  stars: number,
  accuracy: number,
  wpm: number
): Promise<SaveOutcome> {
  if (isTauriRuntime()) {
    return invoke<SaveOutcome>('save_lesson_result', {
      lessonId,
      stars,
      accuracy,
      wpm,
    });
  }

  const progress = readLocal();
  const prev = progress.lessons[lessonId] ?? {
    stars: 0,
    best_accuracy: 0,
    best_wpm: 0,
    completed_count: 0,
  };
  progress.lessons[lessonId] = {
    stars: Math.max(prev.stars, Math.min(3, stars)),
    best_accuracy: Math.max(prev.best_accuracy, accuracy),
    best_wpm: Math.max(prev.best_wpm, wpm),
    completed_count: prev.completed_count + 1,
  };

  const totalStars = computeTotalStars(progress);
  const newlyUnlocked: HatId[] = [];
  for (const hat of HATS) {
    if (totalStars >= hat.requiredStars && !progress.unlocked_hats.includes(hat.id)) {
      progress.unlocked_hats.push(hat.id);
      newlyUnlocked.push(hat.id);
    }
  }
  writeLocal(progress);
  return { progress, newly_unlocked_hats: newlyUnlocked, total_stars: totalStars };
}

export async function updateSettings(params: {
  selected_mascot: MascotId;
  equipped_hat: HatId | null;
  language: Language;
  sound_enabled: boolean;
  voice_enabled: boolean;
}): Promise<PlayerProgress> {
  if (isTauriRuntime()) {
    return invoke<PlayerProgress>('update_settings', {
      selectedMascot: params.selected_mascot,
      equippedHat: params.equipped_hat,
      language: params.language,
      soundEnabled: params.sound_enabled,
      voiceEnabled: params.voice_enabled,
    });
  }

  const progress = readLocal();
  progress.selected_mascot = params.selected_mascot;
  progress.equipped_hat =
    params.equipped_hat && progress.unlocked_hats.includes(params.equipped_hat)
      ? params.equipped_hat
      : null;
  progress.language = params.language;
  progress.sound_enabled = params.sound_enabled;
  progress.voice_enabled = params.voice_enabled;
  writeLocal(progress);
  return progress;
}

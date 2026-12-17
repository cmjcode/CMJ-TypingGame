export type Language = 'en' | 'id';

export type MascotId = 'keycap' | 'monkey' | 'panda' | 'frog' | 'elephant';

export type HatId = 'crown' | 'explorer' | 'party' | 'bowtie' | 'glasses' | 'cape';

export type MascotMood = 'idle' | 'happy' | 'excited' | 'oops';

export type TrackId = 'cubs' | 'explorers' | 'cheetahs';

export type LessonMode = 'letters' | 'words' | 'sentences' | 'arcade';

export type FingerId =
  | 'left-pinky'
  | 'left-ring'
  | 'left-middle'
  | 'left-index'
  | 'right-index'
  | 'right-middle'
  | 'right-ring'
  | 'right-pinky'
  | 'thumb';

export interface LessonRecord {
  stars: number;
  best_accuracy: number;
  best_wpm: number;
  completed_count: number;
}

export interface PlayerProgress {
  selected_mascot: MascotId;
  equipped_hat: HatId | null;
  unlocked_hats: HatId[];
  language: Language;
  sound_enabled: boolean;
  voice_enabled: boolean;
  lessons: Record<string, LessonRecord>;
}

export interface SaveOutcome {
  progress: PlayerProgress;
  newly_unlocked_hats: HatId[];
  total_stars: number;
}

export interface LetterCardCue {
  letter: string;
  emoji: string;
  word: Record<Language, string>;
}

export interface LessonDef {
  id: string;
  track: TrackId;
  mode: LessonMode;
  badgeEmoji: string;
  title: Record<Language, string>;
  subtitle: Record<Language, string>;
  prompts: Record<Language, string[]>;
  caseSensitive?: boolean;
}

export interface HatDef {
  id: HatId;
  emoji: string;
  requiredStars: number;
  name: Record<Language, string>;
}

export interface MascotDef {
  id: MascotId;
  name: Record<Language, string>;
  tagline: Record<Language, string>;
  accent: string;
}

export type StorySceneId = 'race' | 'river' | 'rocket' | 'train' | 'diver' | 'garden' | 'fire' | 'dino';

export interface StoryChapter {
  text: Record<Language, string>;
  prompts: Record<TrackId, Record<Language, string[]>>;
}

export interface StoryDef {
  id: string;
  scene: StorySceneId;
  color: string;
  title: Record<Language, string>;
  subtitle: Record<Language, string>;
  intro: Record<Language, string>;
  chapters: StoryChapter[];
  ending: Record<Language, string>;
}

<script lang="ts">
  import Mascot from './Mascot.svelte';
  import StoryPicker from './StoryPicker.svelte';
  import { MASCOTS, TRACKS, UI_TEXT } from '../lib/i18n';
  import { getLessonsByTrack } from '../lib/lessons';
  import { computeTotalStars } from '../lib/storage';
  import type { LessonDef, PlayerProgress, StoryDef, TrackId } from '../lib/types';

  interface Props {
    progress: PlayerProgress;
    selectedTrack: TrackId;
    onSelectTrack: (track: TrackId) => void;
    onStartLesson: (lesson: LessonDef) => void;
    showStories: boolean;
    onShowStories: () => void;
    onSelectStoryLevel: (level: TrackId) => void;
    onStartStory: (story: StoryDef) => void;
    onOpenCloset: () => void;
    onToggleLanguage: () => void;
    onToggleSound: () => void;
    onToggleVoice: () => void;
  }

  let {
    progress,
    selectedTrack,
    onSelectTrack,
    onStartLesson,
    showStories,
    onShowStories,
    onSelectStoryLevel,
    onStartStory,
    onOpenCloset,
    onToggleLanguage,
    onToggleSound,
    onToggleVoice,
  }: Props = $props();

  const lang = $derived(progress.language);
  const t = $derived(UI_TEXT[lang]);
  const totalStars = $derived(computeTotalStars(progress));
  const lessons = $derived(getLessonsByTrack(selectedTrack));
  const mascotInfo = $derived(MASCOTS.find((m) => m.id === progress.selected_mascot) ?? MASCOTS[0]);
  const nextRecommendedId = $derived(
    lessons.find((l) => (progress.lessons[l.id]?.stars ?? 0) === 0)?.id ?? lessons[0]?.id ?? null
  );
  const trackOrder: TrackId[] = ['cubs', 'explorers', 'cheetahs'];
</script>

<div class="home-layout">
  <header class="top-bar">
    <div class="brand">
      <img class="brand-icon" src="/app-icon.png" alt="CMJ-TypingGame" />
      <div>
        <h1>{t.appTitle}</h1>
        <p>{t.appSubtitle}</p>
      </div>
    </div>

    <div class="toolbar">
      <div class="star-pill">
        <span>⭐</span>
        <strong>{totalStars}</strong>
        <span class="star-label">{t.stars}</span>
      </div>

      <button class="pill-btn primary" onclick={onOpenCloset}>
        <span>👒</span>
        <span>{t.closet}</span>
      </button>

      <button class="pill-btn" onclick={onToggleLanguage} title="Switch EN / ID">
        <span>🌐</span>
        <span>{lang === 'en' ? 'EN → ID' : 'ID → EN'}</span>
      </button>

      <button class="pill-btn icon-only" onclick={onToggleSound} title={progress.sound_enabled ? t.soundOn : t.soundOff}>
        {progress.sound_enabled ? '🔊' : '🔇'}
      </button>

      <button class="pill-btn icon-only" onclick={onToggleVoice} title={progress.voice_enabled ? t.voiceOn : t.voiceOff}>
        {progress.voice_enabled ? '🗣️' : '🤫'}
      </button>
    </div>
  </header>

  <section class="hero-strip">
    <div class="hero-mascot" role="button" tabindex="0" onclick={onOpenCloset} onkeydown={(e) => e.key === 'Enter' && onOpenCloset()}>
      <Mascot mascot={progress.selected_mascot} hat={progress.equipped_hat} mood="idle" size={124} />
      <div class="mascot-card-info">
        <span class="mascot-name">{mascotInfo.name[lang]}</span>
        <span class="mascot-tag">{mascotInfo.tagline[lang]}</span>
      </div>
    </div>

    <div class="track-tabs">
      {#each trackOrder as tid}
        {@const info = TRACKS[tid]}
        <button
          class="track-tab"
          class:active={!showStories && selectedTrack === tid}
          style={`--track-color: ${info.color}`}
          onclick={() => onSelectTrack(tid)}
        >
          <span class="track-emoji">{info.emoji}</span>
          <div class="track-copy">
            <span class="track-age">{info.ages[lang]}</span>
            <strong>{info.title[lang]}</strong>
            <small>{info.desc[lang]}</small>
          </div>
        </button>
      {/each}
      <button class="track-tab" class:active={showStories} style="--track-color: #EF476F" onclick={onShowStories}>
        <svg class="story-icon" viewBox="0 0 48 48" aria-hidden="true">
          <path d="M24 12 Q14 4 3 8 V39 Q14 35 24 43 Z" fill="#FF8FAB" />
          <path d="M24 12 Q34 4 45 8 V39 Q34 35 24 43 Z" fill="#EF476F" />
          <path d="M34 15 L36 20 L41 20.5 L37 24 L38.5 29 L34 26 L29.5 29 L31 24 L27 20.5 L32 20 Z" fill="#FFE066" />
          <path d="M8 17 Q14 15 19 18 M8 24 Q14 22 19 25" stroke="#FFFFFF" stroke-width="3" fill="none" stroke-linecap="round" />
        </svg>
        <div class="track-copy">
          <span class="track-age">{t.storyTabAges}</span>
          <strong>{t.storyTab}</strong>
          <small>{t.storyTabDesc}</small>
        </div>
      </button>
    </div>
  </section>

  {#if showStories}
    <StoryPicker {progress} level={selectedTrack} onSelectLevel={onSelectStoryLevel} {onStartStory} />
  {:else}

  <main class="lesson-grid">
    {#each lessons as lesson, idx (lesson.id)}
      {@const rec = progress.lessons[lesson.id]}
      {@const stars = rec?.stars ?? 0}
      {@const isNext = lesson.id === nextRecommendedId}
      <button
        class="lesson-card"
        class:recommended={isNext}
        class:arcade={lesson.mode === 'arcade'}
        style={`--track-color: ${TRACKS[selectedTrack].color}`}
        onclick={() => onStartLesson(lesson)}
      >
        {#if isNext}
          <span class="next-ribbon">✨ {t.recommended}</span>
        {/if}

        <div class="lesson-top">
          <span class="step-num">#{idx + 1}</span>
          <span class="lesson-emoji">{lesson.badgeEmoji}</span>
          <div class="stars-row" aria-label={`${stars} of 3 stars`}>
            {#each [1, 2, 3] as s}
              <span class:earned={stars >= s}>★</span>
            {/each}
          </div>
        </div>

        <h3>{lesson.title[lang]}</h3>
        <p>{lesson.subtitle[lang]}</p>

        <div class="lesson-footer">
          {#if rec}
            <span class="mini-stat">🎯 {Math.round(rec.best_accuracy)}%</span>
          {:else}
            <span class="mini-stat new-tag">🌟 NEW</span>
          {/if}
          <span class="play-chip">{t.play} ▶</span>
        </div>
      </button>
    {/each}
  </main>
  {/if}
</div>

<style>
  .home-layout {
    position: relative;
    z-index: 1;
    height: 100%;
    max-width: 1140px;
    margin: 0 auto;
    padding: 18px 22px 20px;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .top-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
  }

  .brand {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .brand-icon {
    width: 56px;
    height: 56px;
    border-radius: 14px;
    object-fit: contain;
    filter: drop-shadow(0 6px 12px rgba(22, 59, 92, 0.22));
  }

  .brand h1 {
    margin: 0;
    font-size: 28px;
    line-height: 1.05;
    color: #163b5c;
    text-shadow: 0 2px 0 rgba(255, 255, 255, 0.85);
  }

  .brand p {
    margin: 2px 0 0;
    font-size: 13px;
    font-weight: 700;
    color: #2b5f8a;
  }

  .toolbar {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
  }

  .star-pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 9px 16px;
    border-radius: 999px;
    background: #fff9db;
    border: 2.5px solid #ffd43b;
    font-size: 16px;
    font-weight: 900;
    color: #664400;
  }

  .star-label {
    font-size: 13px;
    font-weight: 700;
    opacity: 0.8;
  }

  .icon-only {
    padding: 10px 13px;
    font-size: 18px;
  }

  .hero-strip {
    display: grid;
    grid-template-columns: 270px 1fr;
    gap: 16px;
    align-items: stretch;
  }

  .hero-mascot {
    background: var(--card-bg);
    border-radius: 26px;
    padding: 10px 16px;
    display: flex;
    align-items: center;
    gap: 10px;
    box-shadow: 0 6px 0 #c6e3f5, var(--shadow-soft);
    border: 3px solid #ffffff;
    cursor: pointer;
    transition: transform 0.16s ease;
  }

  .hero-mascot:hover {
    transform: translateY(-2px);
  }

  .mascot-card-info {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .mascot-name {
    font-size: 18px;
    font-weight: 900;
    color: var(--ink);
  }

  .mascot-tag {
    font-size: 13px;
    font-weight: 700;
    color: var(--ink-soft);
    line-height: 1.3;
  }

  .track-tabs {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }

  .track-tab {
    display: flex;
    align-items: center;
    gap: 12px;
    text-align: left;
    padding: 10px 16px;
    border-radius: 24px;
    background: rgba(255, 255, 255, 0.85);
    border: 3px solid rgba(255, 255, 255, 0.95);
    box-shadow: 0 6px 0 rgba(27, 67, 50, 0.12);
    color: var(--ink);
  }

  .track-tab.active {
    background: #ffffff;
    border-color: var(--track-color);
    box-shadow: 0 7px 0 var(--track-color), var(--shadow-soft);
    transform: translateY(-2px);
  }

  .track-emoji {
    font-size: 34px;
    line-height: 1;
  }

  .story-icon {
    width: 42px;
    height: 42px;
    flex-shrink: 0;
  }

  .track-copy {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .track-age {
    display: inline-block;
    width: fit-content;
    font-size: 11px;
    font-weight: 900;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    padding: 2px 8px;
    border-radius: 999px;
    background: color-mix(in srgb, var(--track-color) 18%, #ffffff);
    color: color-mix(in srgb, var(--track-color) 85%, #111111);
  }

  .track-copy strong {
    font-size: 17px;
    font-weight: 900;
  }

  .track-copy small {
    font-size: 12px;
    font-weight: 700;
    color: var(--ink-soft);
  }

  .lesson-grid {
    flex: 1;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
    align-content: start;
    overflow-y: auto;
    padding: 4px 2px 10px;
  }

  .lesson-card {
    position: relative;
    text-align: left;
    background: var(--card-bg);
    border-radius: 26px;
    padding: 18px 18px 16px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    border: 3px solid #ffffff;
    box-shadow: 0 7px 0 rgba(27, 67, 50, 0.14), var(--shadow-soft);
  }

  .lesson-card.recommended {
    border-color: #ffca3a;
    box-shadow: 0 7px 0 #ff9f1c, var(--shadow-pop);
  }

  .lesson-card.arcade {
    background: linear-gradient(155deg, #fff5fb 0%, #fffbe6 100%);
    border-color: #ff8fab;
  }

  .next-ribbon {
    position: absolute;
    top: -11px;
    right: 16px;
    padding: 4px 12px;
    border-radius: 999px;
    background: linear-gradient(180deg, #ffca3a 0%, #ff9f1c 100%);
    color: #3d2300;
    font-size: 12px;
    font-weight: 900;
    box-shadow: 0 4px 10px rgba(255, 159, 28, 0.35);
  }

  .lesson-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .step-num {
    font-size: 13px;
    font-weight: 900;
    padding: 4px 10px;
    border-radius: 999px;
    background: color-mix(in srgb, var(--track-color) 18%, #ffffff);
    color: color-mix(in srgb, var(--track-color) 85%, #111111);
  }

  .lesson-emoji {
    font-size: 36px;
    line-height: 1;
  }

  .stars-row {
    display: flex;
    gap: 2px;
    font-size: 20px;
    color: #dee2e6;
  }

  .stars-row .earned {
    color: #ffb703;
    text-shadow: 0 2px 4px rgba(255, 183, 3, 0.4);
  }

  .lesson-card h3 {
    margin: 4px 0 0;
    font-size: 20px;
    font-weight: 900;
    color: var(--ink);
  }

  .lesson-card p {
    margin: 0;
    font-size: 13px;
    font-weight: 700;
    color: var(--ink-soft);
    min-height: 34px;
  }

  .lesson-footer {
    margin-top: auto;
    padding-top: 6px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .mini-stat {
    font-size: 13px;
    font-weight: 800;
    color: #2d6a4f;
  }

  .new-tag {
    color: #e76f51;
  }

  .play-chip {
    padding: 6px 14px;
    border-radius: 999px;
    background: var(--track-color);
    color: #ffffff;
    font-size: 13px;
    font-weight: 900;
  }

  @media (max-width: 820px) {
    .hero-strip {
      grid-template-columns: 1fr;
    }
  }

  @media (max-width: 980px) {
    .lesson-grid {
      grid-template-columns: repeat(2, 1fr);
    }
  }
</style>

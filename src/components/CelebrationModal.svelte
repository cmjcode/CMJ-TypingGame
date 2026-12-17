<script lang="ts">
  import Mascot from './Mascot.svelte';
  import ConfettiBurst from './ConfettiBurst.svelte';
  import { HATS, UI_TEXT } from '../lib/i18n';
  import type { LessonSummary } from '../lib/engine';
  import type { HatId, PlayerProgress } from '../lib/types';

  interface Props {
    progress: PlayerProgress;
    summary: LessonSummary;
    newlyUnlockedHats: HatId[];
    hasNextLesson: boolean;
    isStory?: boolean;
    onReplay: () => void;
    onNext: () => void;
    onBackToMap: () => void;
  }

  let {
    progress,
    summary,
    newlyUnlockedHats,
    hasNextLesson,
    isStory = false,
    onReplay,
    onNext,
    onBackToMap,
  }: Props = $props();

  const lang = $derived(progress.language);
  const t = $derived(UI_TEXT[lang]);
  const unlockedDefs = $derived(HATS.filter((h) => newlyUnlockedHats.includes(h.id)));
</script>

<ConfettiBurst active={true} />

<div class="modal-backdrop">
  <div class="modal-card">
    <Mascot mascot={progress.selected_mascot} hat={progress.equipped_hat} mood="excited" size={142} />

    <h2>{isStory ? t.storyComplete : t.lessonComplete}</h2>

    <div class="big-stars" aria-label={`${summary.stars} of 3 stars`}>
      {#each [1, 2, 3] as s}
        <span class="star" class:earned={summary.stars >= s} style={`animation-delay: ${s * 0.14}s`}>★</span>
      {/each}
    </div>

    <div class="metrics-row">
      <div class="metric">
        <span>🎯 {t.accuracy}</span>
        <strong>{Math.round(summary.accuracy)}%</strong>
      </div>
      <div class="metric">
        <span>⚡ {t.speed}</span>
        <strong>{summary.wpm}</strong>
      </div>
      <div class="metric">
        <span>🔥 {t.streak}</span>
        <strong>{summary.bestStreak}</strong>
      </div>
    </div>

    {#if unlockedDefs.length > 0}
      <div class="unlock-banner">
        <strong>🎁 {t.newHatUnlocked}</strong>
        <div class="unlock-list">
          {#each unlockedDefs as hat}
            <span>{hat.emoji} {hat.name[lang]}</span>
          {/each}
        </div>
      </div>
    {/if}

    <div class="actions">
      <button class="pill-btn" onclick={onBackToMap}>🗺️ {t.backToMap}</button>
      <button class="pill-btn green" onclick={onReplay}>🔁 {t.playAgain}</button>
      {#if hasNextLesson}
        <button class="pill-btn primary" onclick={onNext}>🚀 {isStory ? t.nextStory : t.nextLesson}</button>
      {/if}
    </div>
  </div>
</div>

<style>
  .modal-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(27, 67, 50, 0.48);
    backdrop-filter: blur(5px);
    display: grid;
    place-items: center;
    z-index: 50;
    padding: 20px;
  }

  .modal-card {
    width: 100%;
    max-width: 500px;
    background: #ffffff;
    border-radius: 34px;
    border: 5px solid #ffe066;
    box-shadow: 0 24px 60px rgba(0, 0, 0, 0.25);
    padding: 24px 28px 28px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 14px;
    text-align: center;
    animation: popIn 0.3s ease-out;
  }

  h2 {
    margin: 0;
    font-size: 28px;
    font-weight: 900;
    color: #1b4332;
  }

  .big-stars {
    display: flex;
    gap: 10px;
    font-size: 54px;
    line-height: 1;
  }

  .star {
    color: #e2e8f0;
  }

  .star.earned {
    color: #ffb703;
    text-shadow: 0 5px 12px rgba(255, 183, 3, 0.45);
    animation: popIn 0.35s ease-out both;
  }

  .metrics-row {
    width: 100%;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
  }

  .metric {
    background: #f4fbf7;
    border-radius: 20px;
    padding: 12px 8px;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .metric span {
    font-size: 12px;
    font-weight: 800;
    color: var(--ink-soft);
  }

  .metric strong {
    font-size: 24px;
    font-weight: 900;
    color: var(--ink);
  }

  .unlock-banner {
    width: 100%;
    background: linear-gradient(135deg, #fff3bf 0%, #ffd6e0 100%);
    border-radius: 20px;
    padding: 12px 16px;
    border: 2.5px solid #ffca3a;
    color: #5c3200;
  }

  .unlock-list {
    margin-top: 6px;
    display: flex;
    justify-content: center;
    gap: 12px;
    font-size: 17px;
    font-weight: 900;
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 10px;
    margin-top: 4px;
  }
</style>

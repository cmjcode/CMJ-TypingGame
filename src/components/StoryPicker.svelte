<script lang="ts">
  import StoryScene from './scenes/StoryScene.svelte';
  import { previewState } from '../lib/storyEngine';
  import { STORIES } from '../lib/stories';
  import { TRACKS, UI_TEXT } from '../lib/i18n';
  import type { PlayerProgress, StoryDef, TrackId } from '../lib/types';

  interface Props {
    progress: PlayerProgress;
    level: TrackId;
    onSelectLevel: (level: TrackId) => void;
    onStartStory: (story: StoryDef) => void;
  }

  let { progress, level, onSelectLevel, onStartStory }: Props = $props();

  const lang = $derived(progress.language);
  const t = $derived(UI_TEXT[lang]);
  const levels: TrackId[] = ['cubs', 'explorers', 'cheetahs'];
  const levelName = $derived({ cubs: t.levelLetters, explorers: t.levelWords, cheetahs: t.levelSentences });
  const preview = previewState();
</script>

<main class="picker">
  <div class="levels" role="group" aria-label={t.chooseLevel}>
    <span>{t.chooseLevel}</span>
    {#each levels as id}
      <button class:active={level === id} aria-pressed={level === id} style={`--c: ${TRACKS[id].color}`} onclick={() => onSelectLevel(id)}>
        <strong>{levelName[id]}</strong>
        <small>{TRACKS[id].ages[lang]}</small>
      </button>
    {/each}
  </div>

  <div class="grid">
    {#each STORIES as story (story.id)}
      {@const stars = progress.lessons[story.id]?.stars ?? 0}
      <button class="story" style={`--c: ${story.color}`} onclick={() => onStartStory(story)}>
        <span class="picture">
          <StoryScene scene={story.scene} s={preview} mascot={progress.selected_mascot} hat={progress.equipped_hat} mood="happy" />
        </span>
        <span class="copy">
          <strong>{story.title[lang]}</strong>
          <small>{story.subtitle[lang]}</small>
          <span class="stars" role="img" aria-label={`${stars} / 3 ${t.stars}`}>
            {#each [1, 2, 3] as n}
              <svg width="22" height="22" viewBox="-12 -12 24 24" aria-hidden="true">
                <path d="M0 -11 L3.3 -3.6 L11 -3 L5 2.2 L7 10 L0 5.8 L-7 10 L-5 2.2 L-11 -3 L-3.3 -3.6 Z" fill={stars >= n ? '#FFB703' : '#DCE5EC'} />
              </svg>
            {/each}
          </span>
        </span>
      </button>
    {/each}
  </div>
</main>

<style>
  .picker {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .levels {
    display: flex;
    align-items: center;
    gap: 10px;
    font-weight: 900;
    color: #163b5c;
  }

  .levels button {
    display: flex;
    align-items: baseline;
    gap: 8px;
    padding: 8px 16px;
    border-radius: 99px;
    background: rgba(255, 255, 255, 0.8);
    border: 3px solid #ffffff;
    color: var(--ink);
    font-size: 16px;
  }

  .levels button.active {
    background: #ffffff;
    border-color: var(--c);
    box-shadow: 0 4px 0 var(--c);
  }

  .levels small {
    font-size: 12px;
    font-weight: 700;
    color: var(--ink-soft);
  }

  .grid {
    flex: 1;
    min-height: 0;
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 14px;
    grid-auto-rows: max-content;
    align-content: start;
    overflow-y: auto;
    padding: 4px 4px 12px;
  }

  .story {
    display: flex;
    flex-direction: column;
    padding: 0;
    overflow: hidden;
    text-align: left;
    border-radius: 24px;
    background: #ffffff;
    border: 4px solid #ffffff;
    color: var(--ink);
    box-shadow: 0 6px 0 var(--c), var(--shadow-soft);
  }

  .picture {
    display: block;
    height: 118px;
    flex-shrink: 0;
    border-radius: 18px;
    overflow: hidden;
  }

  .copy {
    display: flex;
    flex-direction: column;
    gap: 3px;
    padding: 10px 12px 12px;
  }

  .copy strong {
    font-size: 18px;
    font-weight: 900;
  }

  .copy small {
    font-size: 13px;
    font-weight: 700;
    color: var(--ink-soft);
  }

  .stars {
    display: flex;
    gap: 2px;
    margin-top: 4px;
  }

  @media (max-width: 900px) {
    .grid {
      grid-template-columns: repeat(2, 1fr);
    }
  }
</style>

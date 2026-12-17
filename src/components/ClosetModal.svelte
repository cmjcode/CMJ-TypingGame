<script lang="ts">
  import Mascot from './Mascot.svelte';
  import { HATS, MASCOTS, UI_TEXT } from '../lib/i18n';
  import { computeTotalStars } from '../lib/storage';
  import type { HatId, MascotId, PlayerProgress } from '../lib/types';

  interface Props {
    progress: PlayerProgress;
    onSelectMascot: (id: MascotId) => void;
    onSelectHat: (id: HatId | null) => void;
    onClose: () => void;
  }

  let { progress, onSelectMascot, onSelectHat, onClose }: Props = $props();

  const lang = $derived(progress.language);
  const t = $derived(UI_TEXT[lang]);
  const totalStars = $derived(computeTotalStars(progress));
</script>

<div class="modal-backdrop">
  <div class="closet-card">
    <header class="closet-head">
      <h2>👒 {t.closetTitle}</h2>
      <span class="stars-badge">⭐ {totalStars} {t.stars}</span>
    </header>

    <div class="preview-stage">
      <Mascot mascot={progress.selected_mascot} hat={progress.equipped_hat} mood="happy" size={146} />
    </div>

    <div class="section">
      <h3>{t.chooseFriend}</h3>
      <div class="mascot-grid">
        {#each MASCOTS as m}
          <button
            class="choice-card"
            class:selected={progress.selected_mascot === m.id}
            onclick={() => onSelectMascot(m.id)}
          >
            <Mascot mascot={m.id} hat={progress.selected_mascot === m.id ? progress.equipped_hat : null} size={74} />
            <strong>{m.name[lang]}</strong>
          </button>
        {/each}
      </div>
    </div>

    <div class="section">
      <h3>{t.chooseAccessory}</h3>
      <div class="hat-grid">
        <button
          class="hat-card"
          class:selected={progress.equipped_hat === null}
          onclick={() => onSelectHat(null)}
        >
          <span class="hat-emoji">✨</span>
          <span>{t.noHat}</span>
        </button>

        {#each HATS as h}
          {@const unlocked = progress.unlocked_hats.includes(h.id)}
          <button
            class="hat-card"
            class:selected={progress.equipped_hat === h.id}
            class:locked={!unlocked}
            disabled={!unlocked}
            onclick={() => onSelectHat(h.id)}
          >
            <span class="hat-emoji">{unlocked ? h.emoji : '🔒'}</span>
            <span>{h.name[lang]}</span>
            {#if !unlocked}
              <small>⭐ {h.requiredStars} {t.needStars}</small>
            {/if}
          </button>
        {/each}
      </div>
    </div>

    <button class="pill-btn primary done-btn" onclick={onClose}>
      🎉 {t.done}
    </button>
  </div>
</div>

<style>
  .modal-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(22, 59, 92, 0.48);
    backdrop-filter: blur(5px);
    display: grid;
    place-items: center;
    z-index: 55;
    padding: 16px;
  }

  .closet-card {
    width: 100%;
    max-width: 740px;
    max-height: 92vh;
    overflow-y: auto;
    background: #ffffff;
    border-radius: 32px;
    border: 4px solid #6eb8f0;
    box-shadow: 0 24px 60px rgba(0, 0, 0, 0.24);
    padding: 20px 24px 22px;
    display: flex;
    flex-direction: column;
    gap: 14px;
    animation: popIn 0.25s ease-out;
  }

  .closet-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .closet-head h2 {
    margin: 0;
    font-size: 24px;
    font-weight: 900;
    color: #163b5c;
  }

  .stars-badge {
    background: #fff9db;
    border: 2px solid #ffd43b;
    padding: 6px 14px;
    border-radius: 999px;
    font-weight: 900;
    color: #664400;
  }

  .preview-stage {
    display: flex;
    justify-content: center;
    background: linear-gradient(135deg, #d8f1fc 0%, #fff7e8 100%);
    border-radius: 24px;
    padding: 8px;
  }

  .section h3 {
    margin: 0 0 8px;
    font-size: 15px;
    font-weight: 900;
    color: var(--ink-soft);
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }

  .mascot-grid {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 10px;
  }

  .choice-card {
    background: #f8fafc;
    border: 3px solid #e2e8f0;
    border-radius: 20px;
    padding: 10px 6px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    font-size: 13px;
    font-weight: 900;
    color: var(--ink);
  }

  .choice-card.selected {
    background: #fff9db;
    border-color: #ff9f1c;
    box-shadow: 0 4px 0 #ff9f1c;
  }

  .hat-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
  }

  .hat-card {
    background: #f8fafc;
    border: 2.5px solid #e2e8f0;
    border-radius: 18px;
    padding: 10px 8px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 3px;
    font-size: 12px;
    font-weight: 800;
    color: var(--ink);
  }

  .hat-card.selected {
    background: #e6fcf5;
    border-color: #2ec4b6;
    box-shadow: 0 4px 0 #2ec4b6;
  }

  .hat-card.locked {
    opacity: 0.55;
    cursor: not-allowed;
  }

  .hat-emoji {
    font-size: 26px;
    line-height: 1.1;
  }

  .hat-card small {
    font-size: 11px;
    color: #9c6644;
  }

  .done-btn {
    align-self: center;
    padding: 12px 32px;
    font-size: 17px;
  }
</style>

<script lang="ts">
  import { onMount } from 'svelte';
  import { relaunch } from '@tauri-apps/plugin-process';
  import type { Update } from '@tauri-apps/plugin-updater';
  import { UI_TEXT } from '../lib/i18n';
  import { createProgressTracker, findUpdate } from '../lib/updater';
  import type { Language } from '../lib/types';

  interface Props {
    language: Language;
    /** False while a child is playing: the banner hides and the app never restarts. */
    visible: boolean;
  }

  let { language, visible }: Props = $props();

  let update: Update | null = null;
  let version = $state('');
  let phase = $state<'idle' | 'available' | 'downloading' | 'ready' | 'failed'>('idle');
  let percent = $state<number | null>(null);

  const t = $derived(UI_TEXT[language]);

  onMount(async () => {
    update = await findUpdate();
    if (update) {
      version = update.version;
      phase = 'available';
    }
  });

  async function install() {
    if (!update) return;
    phase = 'downloading';
    percent = null;
    const track = createProgressTracker();
    try {
      await update.downloadAndInstall((event) => (percent = track(event)));
    } catch (err) {
      console.error('Update failed:', err);
      phase = 'failed';
      return;
    }
    phase = 'ready';
    // If a lesson was started meanwhile, wait for the Restart button instead.
    if (visible) await restart();
  }

  async function restart() {
    try {
      await relaunch();
    } catch (err) {
      console.error('Relaunch failed:', err);
    }
  }
</script>

{#if visible && phase !== 'idle'}
  <div class="update-banner" role="status">
    <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
      <circle cx="12" cy="12" r="11" fill="#38b2ac" />
      {#if phase === 'ready'}
        <path d="M7 12.5l3.5 3.5L17 9" />
      {:else if phase === 'failed'}
        <path d="M12 6.5v7M12 17v.2" />
      {:else}
        <path d="M12 6v9M8 11.5l4 4 4-4M8 18h8" />
      {/if}
    </svg>

    {#if phase === 'available'}
      <span>{t.updateAvailable.replace('{version}', version)}</span>
      <button class="pill-btn green" onclick={install}>{t.updateNow}</button>
      <button class="pill-btn" onclick={() => (phase = 'idle')}>{t.updateLater}</button>
    {:else if phase === 'downloading'}
      <span>{t.updateDownloading}{percent === null ? '' : ` ${percent}%`}</span>
      <progress max="100" value={percent}></progress>
    {:else if phase === 'ready'}
      <span>{t.updateReady}</span>
      <button class="pill-btn green" onclick={restart}>{t.updateRestart}</button>
    {:else}
      <span>{t.updateFailed}</span>
      <button class="pill-btn green" onclick={install}>{t.updateRetry}</button>
      <button class="pill-btn" onclick={() => (phase = 'idle')}>{t.updateLater}</button>
    {/if}
  </div>
{/if}

<style>
  .update-banner {
    position: fixed;
    left: 50%;
    bottom: 18px;
    transform: translateX(-50%);
    z-index: 5;
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 14px 12px 16px;
    border-radius: 999px;
    border: 3px solid #ffffff;
    background: #e9fbf5;
    box-shadow: var(--shadow-pop);
    font-size: 15px;
    font-weight: 800;
    white-space: nowrap;
  }

  path {
    fill: none;
    stroke: #ffffff;
    stroke-width: 2.4;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  progress {
    width: 180px;
    accent-color: #38b2ac;
  }
</style>

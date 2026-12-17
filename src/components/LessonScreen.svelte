<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import Mascot from './Mascot.svelte';
  import KeyboardGuide from './KeyboardGuide.svelte';
  import ConfettiBurst from './ConfettiBurst.svelte';
  import {
    applyKeystroke,
    calculateAccuracy,
    calculateWpm,
    createSession,
    getCurrentPrompt,
    getExpectedChar,
    getSessionProgressRatio,
    summarizeSession,
    type LessonSummary,
    type TypingSessionState,
  } from '../lib/engine';
  import { playCorrectNote, playFanfare, playSoftBoop, playWordSparkle, speakText, stopSpeech } from '../lib/audio';
  import { LETTER_CUES } from '../lib/lessons';
  import { UI_TEXT } from '../lib/i18n';
  import type { LessonDef, MascotMood, PlayerProgress } from '../lib/types';

  interface Props {
    lesson: LessonDef;
    progress: PlayerProgress;
    onBack: () => void;
    onComplete: (summary: LessonSummary) => void;
  }

  let { lesson, progress, onBack, onComplete }: Props = $props();

  const lang = $derived(progress.language);
  const t = $derived(UI_TEXT[lang]);

  let session = $state<TypingSessionState>(createSession([]));
  let mood = $state<MascotMood>('idle');
  let speech = $state<string | null>(null);
  let wrongKey = $state<string | null>(null);
  let pressedKey = $state<string | null>(null);
  let showSparkle = $state(false);
  let nowTick = $state(Date.now());

  let moodTimer: ReturnType<typeof setTimeout> | null = null;
  let wrongTimer: ReturnType<typeof setTimeout> | null = null;
  let pressedTimer: ReturnType<typeof setTimeout> | null = null;
  let sparkleTimer: ReturnType<typeof setTimeout> | null = null;
  let clockInterval: ReturnType<typeof setInterval> | null = null;

  function clearTimers() {
    if (moodTimer) clearTimeout(moodTimer);
    if (wrongTimer) clearTimeout(wrongTimer);
    if (pressedTimer) clearTimeout(pressedTimer);
    if (sparkleTimer) clearTimeout(sparkleTimer);
    if (clockInterval) clearInterval(clockInterval);
    stopSpeech();
  }

  function speakCurrentTarget(s: TypingSessionState) {
    const prompt = getCurrentPrompt(s);
    if (!prompt) return;
    if (lesson.mode === 'letters') {
      const cue = LETTER_CUES[prompt.toLowerCase()];
      if (cue) {
        speakText(`${cue.letter}, ${cue.word[lang]}`, lang, progress.voice_enabled);
      } else {
        speakText(prompt, lang, progress.voice_enabled);
      }
    } else if (lesson.mode === 'words') {
      speakText(prompt, lang, progress.voice_enabled);
    }
  }

  function resetSession() {
    clearTimers();
    const fresh = createSession(lesson.prompts[lang]);
    session = fresh;
    mood = 'idle';
    speech = null;
    wrongKey = null;
    pressedKey = null;
    showSparkle = false;
    nowTick = Date.now();
    speakCurrentTarget(fresh);
    clockInterval = setInterval(() => {
      nowTick = Date.now();
    }, 500);
  }

  $effect(() => {
    lesson.id;
    lang;
    resetSession();
  });

  function setTempMood(nextMood: MascotMood, bubble: string | null, ms = 750) {
    mood = nextMood;
    speech = bubble;
    if (moodTimer) clearTimeout(moodTimer);
    moodTimer = setTimeout(() => {
      mood = 'idle';
      speech = null;
    }, ms);
  }

  function handleKeyDown(e: KeyboardEvent) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === ' ' || e.key.startsWith('Arrow')) {
      e.preventDefault();
    }
    if (session.completed) return;

    const now = Date.now();
    const outcome = applyKeystroke(session, e.key, now, lesson.caseSensitive ?? false);
    if (outcome.kind === 'ignored') return;

    session = outcome.state;
    pressedKey = e.key;
    if (pressedTimer) clearTimeout(pressedTimer);
    pressedTimer = setTimeout(() => (pressedKey = null), 130);

    if (outcome.kind === 'mistake') {
      playSoftBoop(progress.sound_enabled);
      wrongKey = e.key;
      if (wrongTimer) clearTimeout(wrongTimer);
      wrongTimer = setTimeout(() => (wrongKey = null), 420);
      setTempMood('oops', t.oopsTryAgain, 950);
      return;
    }

    if (outcome.kind === 'correct') {
      playCorrectNote(outcome.state.streak, progress.sound_enabled);
      if (outcome.state.streak > 0 && outcome.state.streak % 5 === 0) {
        setTempMood('excited', `${t.awesomeStreak} 🔥 ${outcome.state.streak}`, 900);
      } else {
        setTempMood('happy', null, 450);
      }
      return;
    }

    if (outcome.kind === 'prompt-complete') {
      playWordSparkle(progress.sound_enabled);
      setTempMood('excited', t.greatJob, 900);
      speakCurrentTarget(outcome.state);
      return;
    }

    if (outcome.kind === 'lesson-complete') {
      playFanfare(progress.sound_enabled);
      mood = 'excited';
      speech = t.lessonComplete;
      showSparkle = true;
      if (sparkleTimer) clearTimeout(sparkleTimer);
      const summary = summarizeSession(outcome.state, lesson.track, now);
      sparkleTimer = setTimeout(() => {
        onComplete(summary);
      }, 650);
    }
  }

  onMount(() => {
    window.addEventListener('keydown', handleKeyDown);
  });

  onDestroy(() => {
    window.removeEventListener('keydown', handleKeyDown);
    clearTimers();
  });

  const currentPrompt = $derived(getCurrentPrompt(session));
  const expectedChar = $derived(getExpectedChar(session));
  const progressRatio = $derived(getSessionProgressRatio(session));
  const accuracy = $derived(calculateAccuracy(session.correctCount, session.mistakeCount));
  const liveWpm = $derived(
    session.startedAtMs ? calculateWpm(session.correctCount, Math.max(1000, nowTick - session.startedAtMs)) : 0
  );
  const activeLetterCue = $derived(
    lesson.mode === 'letters' && expectedChar ? LETTER_CUES[expectedChar.toLowerCase()] ?? null : null
  );
</script>

<ConfettiBurst active={showSparkle} />

<div class="lesson-layout">
  <!-- Top HUD -->
  <header class="hud-bar">
    <button class="pill-btn" onclick={onBack}>
      <span>←</span>
      <span>{t.backToMap}</span>
    </button>

    <div class="lesson-heading">
      <span class="emoji">{lesson.badgeEmoji}</span>
      <h2>{lesson.title[lang]}</h2>
    </div>

    <div class="hud-stats">
      <div class="stat-chip streak">🔥 {t.streak}: <strong>{session.streak}</strong></div>
      <div class="stat-chip acc">🎯 {t.accuracy}: <strong>{Math.round(accuracy)}%</strong></div>
      {#if lesson.track !== 'cubs'}
        <div class="stat-chip wpm">⚡ {t.speed}: <strong>{liveWpm}</strong></div>
      {/if}
    </div>
  </header>

  <!-- Walking Mascot Progress Track -->
  <div class="progress-track">
    <div class="track-rail">
      <div class="track-fill" style={`width: ${Math.round(progressRatio * 100)}%`}></div>
      <div class="walker" style={`left: calc(${Math.round(progressRatio * 100)}% - 18px)`}>
        {progress.selected_mascot === 'keycap'
          ? '⌨️'
          : progress.selected_mascot === 'monkey'
            ? '🐵'
            : progress.selected_mascot === 'panda'
              ? '🐼'
              : progress.selected_mascot === 'frog'
                ? '🐸'
                : '🐘'}
      </div>
    </div>
    <span class="chest" title="Treasure">🏆</span>
  </div>

  <!-- Main Interactive Stage -->
  <section class="stage-card">
    <div class="mascot-col">
      <Mascot
        mascot={progress.selected_mascot}
        hat={progress.equipped_hat}
        {mood}
        size={150}
        {speech}
      />
    </div>

    <div class="prompt-col">
      {#if lesson.mode === 'letters' && activeLetterCue}
        <div class="cub-card">
          <div class="cub-picture">{activeLetterCue.emoji}</div>
          <div class="cub-letter-box">
            <span class="cub-hint">{t.pressKey}</span>
            <div class="giant-letter">{activeLetterCue.letter}</div>
            <span class="cub-word">{activeLetterCue.word[lang]}</span>
          </div>
        </div>
      {:else}
        <div class="prompt-label">
          {expectedChar === ' ' ? t.pressSpace : t.pressKey}
        </div>
        <div class="tiles-wrap" class:sentence-mode={lesson.mode === 'sentences'}>
          {#each currentPrompt.split('') as ch, idx}
            {@const done = idx < session.charIndex}
            {@const active = idx === session.charIndex}
            <span
              class="char-tile"
              class:done
              class:active
              class:space-tile={ch === ' '}
            >
              {ch === ' ' ? '␣' : ch}
            </span>
          {/each}
        </div>
        <div class="prompt-counter">
          {Math.min(session.promptIndex + 1, session.prompts.length)} / {session.prompts.length}
        </div>
      {/if}
    </div>
  </section>

  <!-- Color-Coded Keyboard & Cartoon Hands -->
  <KeyboardGuide {expectedChar} {wrongKey} {pressedKey} language={lang} />
</div>

<style>
  .lesson-layout {
    position: relative;
    z-index: 1;
    height: 100%;
    max-width: 1080px;
    margin: 0 auto;
    padding: 14px 20px 14px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .hud-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  .lesson-heading {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .lesson-heading .emoji {
    font-size: 28px;
  }

  .lesson-heading h2 {
    margin: 0;
    font-size: 22px;
    font-weight: 900;
    color: #1b4332;
  }

  .hud-stats {
    display: flex;
    gap: 8px;
  }

  .stat-chip {
    background: rgba(255, 255, 255, 0.92);
    border-radius: 999px;
    padding: 7px 14px;
    font-size: 14px;
    font-weight: 800;
    color: var(--ink);
    box-shadow: 0 4px 12px rgba(27, 67, 50, 0.1);
  }

  .progress-track {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 0 4px;
  }

  .track-rail {
    position: relative;
    flex: 1;
    height: 18px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.78);
    border: 2.5px solid #ffffff;
    box-shadow: inset 0 2px 6px rgba(0, 0, 0, 0.08);
  }

  .track-fill {
    height: 100%;
    border-radius: 999px;
    background: linear-gradient(90deg, #52b788 0%, #ffca3a 100%);
    transition: width 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  .walker {
    position: absolute;
    top: -12px;
    font-size: 28px;
    transition: left 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
    filter: drop-shadow(0 3px 4px rgba(0, 0, 0, 0.2));
  }

  .chest {
    font-size: 28px;
  }

  .stage-card {
    flex: 1;
    min-height: 210px;
    background: var(--card-bg);
    border-radius: 30px;
    border: 4px solid #ffffff;
    box-shadow: var(--shadow-soft);
    padding: 16px 26px;
    display: grid;
    grid-template-columns: 200px 1fr;
    align-items: center;
    gap: 20px;
  }

  .mascot-col {
    display: flex;
    justify-content: center;
    align-items: center;
  }

  .prompt-col {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12px;
  }

  .cub-card {
    display: flex;
    align-items: center;
    gap: 28px;
    background: linear-gradient(135deg, #fff9db 0%, #e7f5ff 100%);
    border: 3px solid #ffe066;
    border-radius: 28px;
    padding: 18px 36px;
    animation: popIn 0.25s ease-out;
  }

  .cub-picture {
    font-size: 86px;
    line-height: 1;
    filter: drop-shadow(0 6px 10px rgba(0, 0, 0, 0.12));
  }

  .cub-letter-box {
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .cub-hint {
    font-size: 13px;
    font-weight: 800;
    color: var(--ink-soft);
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  .giant-letter {
    font-size: 88px;
    font-weight: 900;
    line-height: 1;
    color: #ff6b35;
    text-shadow: 0 5px 0 #ffd166;
  }

  .cub-word {
    margin-top: 4px;
    font-size: 22px;
    font-weight: 900;
    color: var(--ink);
  }

  .prompt-label {
    font-size: 14px;
    font-weight: 800;
    color: var(--ink-soft);
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .tiles-wrap {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 10px;
  }

  .char-tile {
    min-width: 58px;
    height: 68px;
    padding: 0 12px;
    border-radius: 18px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 38px;
    font-weight: 900;
    background: #f1f5f9;
    color: #64748b;
    border: 3px solid #dbe4ee;
    transition: transform 0.14s ease, background 0.14s ease;
  }

  .tiles-wrap.sentence-mode .char-tile {
    min-width: 34px;
    height: 48px;
    padding: 0 7px;
    font-size: 24px;
    border-radius: 12px;
  }

  .char-tile.space-tile {
    min-width: 30px;
    color: #94a3b8;
  }

  .char-tile.done {
    background: #d8f3dc;
    border-color: #52b788;
    color: #1b4332;
    transform: scale(0.96);
  }

  .char-tile.active {
    background: #fff3bf;
    border-color: #ff9f1c;
    color: #273043;
    transform: translateY(-5px) scale(1.1);
    box-shadow: 0 6px 0 #ff9f1c;
  }

  .prompt-counter {
    font-size: 13px;
    font-weight: 800;
    color: var(--ink-soft);
  }
</style>

<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import Mascot from './Mascot.svelte';
  import ConfettiBurst from './ConfettiBurst.svelte';
  import { calculateAccuracy, calculateStars, calculateWpm, type LessonSummary } from '../lib/engine';
  import { playCorrectNote, playFanfare, playPopSound, playSoftBoop } from '../lib/audio';
  import { UI_TEXT } from '../lib/i18n';
  import type { LessonDef, MascotMood, PlayerProgress } from '../lib/types';

  interface Props {
    lesson: LessonDef;
    progress: PlayerProgress;
    onBack: () => void;
    onComplete: (summary: LessonSummary) => void;
  }

  interface FloatingFruit {
    id: number;
    word: string;
    typed: number;
    emoji: string;
    x: number;
    y: number;
    speed: number;
    color: string;
  }

  interface PopBurst {
    id: number;
    x: number;
    y: number;
    emoji: string;
  }

  let { lesson, progress, onBack, onComplete }: Props = $props();

  const lang = $derived(progress.language);
  const t = $derived(UI_TEXT[lang]);
  const GOAL_POPS = 10;

  const FRUIT_STYLES = [
    { emoji: '🍎', color: '#FF595E' },
    { emoji: '🍌', color: '#FFCA3A' },
    { emoji: '🍓', color: '#FF4D6D' },
    { emoji: '🍉', color: '#52B788' },
    { emoji: '🍇', color: '#9B5DE5' },
    { emoji: '🍍', color: '#FFB703' },
    { emoji: '🍑', color: '#FF9F1C' },
    { emoji: '🥝', color: '#70E000' },
  ];

  let fruits = $state<FloatingFruit[]>([]);
  let bursts = $state<PopBurst[]>([]);
  let activeId = $state<number | null>(null);
  let poppedCount = $state(0);
  let correctChars = $state(0);
  let mistakes = $state(0);
  let streak = $state(0);
  let bestStreak = $state(0);
  let startedAtMs = $state<number | null>(null);
  let finished = $state(false);
  let mood = $state<MascotMood>('idle');
  let speech = $state<string | null>(null);

  let nextFruitId = 1;
  let wordCursor = 0;
  let rafId: number | null = null;
  let lastFrame = 0;
  let moodTimer: ReturnType<typeof setTimeout> | null = null;

  function spawnFruit(startY = 92): FloatingFruit {
    const words = lesson.prompts[lang];
    const word = words[wordCursor % words.length];
    wordCursor++;
    const style = FRUIT_STYLES[nextFruitId % FRUIT_STYLES.length];
    const lane = (nextFruitId * 23) % 72;
    const f: FloatingFruit = {
      id: nextFruitId++,
      word,
      typed: 0,
      emoji: style.emoji,
      x: 12 + lane,
      y: startY,
      speed: 7.5 + (nextFruitId % 3) * 1.4,
      color: style.color,
    };
    return f;
  }

  function setTempMood(nextMood: MascotMood, msg: string | null) {
    mood = nextMood;
    speech = msg;
    if (moodTimer) clearTimeout(moodTimer);
    moodTimer = setTimeout(() => {
      mood = 'idle';
      speech = null;
    }, 650);
  }

  function tick(ts: number) {
    if (finished) return;
    if (!lastFrame) lastFrame = ts;
    const dt = Math.min(0.08, (ts - lastFrame) / 1000);
    lastFrame = ts;

    const updated: FloatingFruit[] = [];
    for (const f of fruits) {
      const ny = f.y - f.speed * dt;
      if (ny < -8) {
        if (activeId === f.id) activeId = null;
      } else {
        updated.push({ ...f, y: ny });
      }
    }

    while (updated.length < 3 && poppedCount + updated.length < GOAL_POPS + 2) {
      updated.push(spawnFruit(96 + updated.length * 10));
    }

    fruits = updated;
    rafId = requestAnimationFrame(tick);
  }

  function finishRound() {
    if (finished) return;
    finished = true;
    if (rafId) cancelAnimationFrame(rafId);
    playFanfare(progress.sound_enabled);
    mood = 'excited';
    speech = t.fruitPopRoundDone;

    const now = Date.now();
    const acc = calculateAccuracy(correctChars, mistakes);
    const elapsed = startedAtMs ? Math.max(1000, now - startedAtMs) : 1000;
    const wpm = calculateWpm(correctChars, elapsed);
    const stars = calculateStars('cheetahs', acc, wpm);

    setTimeout(() => {
      onComplete({
        accuracy: acc,
        wpm,
        stars,
        bestStreak,
        totalChars: correctChars,
      });
    }, 700);
  }

  function handleKeyDown(e: KeyboardEvent) {
    if (finished || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === ' ' || e.key.startsWith('Arrow')) e.preventDefault();
    if (e.key.length !== 1) return;

    const ch = e.key.toLowerCase();
    if (!startedAtMs) startedAtMs = Date.now();

    let target = activeId !== null ? fruits.find((f) => f.id === activeId) ?? null : null;
    if (!target) {
      // Pick the highest fruit whose first letter matches
      const candidates = fruits
        .filter((f) => f.word[0]?.toLowerCase() === ch)
        .sort((a, b) => a.y - b.y);
      target = candidates[0] ?? null;
      if (target) activeId = target.id;
    }

    if (!target) {
      mistakes++;
      streak = 0;
      playSoftBoop(progress.sound_enabled);
      setTempMood('oops', null);
      return;
    }

    const expected = target.word[target.typed]?.toLowerCase();
    if (ch !== expected) {
      mistakes++;
      streak = 0;
      playSoftBoop(progress.sound_enabled);
      setTempMood('oops', null);
      return;
    }

    correctChars++;
    streak++;
    bestStreak = Math.max(bestStreak, streak);

    const nextTyped = target.typed + 1;
    if (nextTyped >= target.word.length) {
      // Pop the fruit!
      playPopSound(progress.sound_enabled);
      const burstId = Date.now() + target.id;
      bursts = [...bursts, { id: burstId, x: target.x, y: target.y, emoji: target.emoji }];
      setTimeout(() => {
        bursts = bursts.filter((b) => b.id !== burstId);
      }, 550);

      fruits = fruits.filter((f) => f.id !== target!.id);
      activeId = null;
      poppedCount++;
      setTempMood('excited', `✨ +1 ${target.emoji}`);

      if (poppedCount >= GOAL_POPS) {
        finishRound();
      }
    } else {
      playCorrectNote(streak, progress.sound_enabled);
      fruits = fruits.map((f) => (f.id === target!.id ? { ...f, typed: nextTyped } : f));
      setTempMood('happy', null);
    }
  }

  onMount(() => {
    fruits = [spawnFruit(74), spawnFruit(88), spawnFruit(102)];
    window.addEventListener('keydown', handleKeyDown);
    rafId = requestAnimationFrame(tick);
  });

  onDestroy(() => {
    window.removeEventListener('keydown', handleKeyDown);
    if (rafId) cancelAnimationFrame(rafId);
    if (moodTimer) clearTimeout(moodTimer);
  });
</script>

<ConfettiBurst active={finished} />

<div class="arcade-layout">
  <header class="hud-bar">
    <button class="pill-btn" onclick={onBack}>
      <span>←</span>
      <span>{t.backToMap}</span>
    </button>

    <div class="title-box">
      <span>🍓</span>
      <h2>{lesson.title[lang]}</h2>
    </div>

    <div class="hud-stats">
      <div class="stat-chip">💥 {t.fruitPopScore}: <strong>{poppedCount} / {GOAL_POPS}</strong></div>
      <div class="stat-chip">🔥 {t.streak}: <strong>{streak}</strong></div>
    </div>
  </header>

  <div class="hint-banner">{t.fruitPopHint}</div>

  <section class="sky-arena">
    {#each fruits as fruit (fruit.id)}
      {@const isLocked = activeId === fruit.id}
      <div
        class="fruit-bubble"
        class:locked={isLocked}
        style={`left: ${fruit.x}%; top: ${fruit.y}%; --bubble-color: ${fruit.color}`}
      >
        <span class="fruit-icon">{fruit.emoji}</span>
        <span class="fruit-word">
          <span class="typed-part">{fruit.word.slice(0, fruit.typed)}</span><span class="rest-part">{fruit.word.slice(fruit.typed)}</span>
        </span>
      </div>
    {/each}

    {#each bursts as b (b.id)}
      <div class="pop-burst" style={`left: ${b.x}%; top: ${b.y}%`}>
        ✨ {b.emoji} ✨
      </div>
    {/each}

    <div class="arcade-mascot">
      <Mascot mascot={progress.selected_mascot} hat={progress.equipped_hat} {mood} size={130} {speech} />
    </div>
  </section>
</div>

<style>
  .arcade-layout {
    position: relative;
    z-index: 1;
    height: 100%;
    max-width: 1080px;
    margin: 0 auto;
    padding: 14px 20px 18px;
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

  .title-box {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 24px;
  }

  .title-box h2 {
    margin: 0;
    font-size: 23px;
    font-weight: 900;
    color: #1b4332;
  }

  .hud-stats {
    display: flex;
    gap: 8px;
  }

  .stat-chip {
    background: rgba(255, 255, 255, 0.94);
    border-radius: 999px;
    padding: 8px 15px;
    font-size: 14px;
    font-weight: 800;
    color: var(--ink);
    box-shadow: 0 4px 12px rgba(27, 67, 50, 0.12);
  }

  .hint-banner {
    text-align: center;
    font-size: 15px;
    font-weight: 800;
    color: #1b4332;
    background: rgba(255, 255, 255, 0.78);
    padding: 8px 16px;
    border-radius: 999px;
    align-self: center;
  }

  .sky-arena {
    position: relative;
    flex: 1;
    border-radius: 32px;
    background: linear-gradient(180deg, rgba(255, 255, 255, 0.55) 0%, rgba(255, 255, 255, 0.82) 100%);
    border: 4px solid #ffffff;
    box-shadow: var(--shadow-soft);
    overflow: hidden;
  }

  .fruit-bubble {
    position: absolute;
    transform: translate(-50%, -50%);
    display: inline-flex;
    align-items: center;
    gap: 10px;
    padding: 12px 20px;
    border-radius: 999px;
    background: #ffffff;
    border: 4px solid var(--bubble-color);
    box-shadow: 0 8px 0 color-mix(in srgb, var(--bubble-color) 40%, #ffffff), 0 12px 24px rgba(0, 0, 0, 0.12);
    transition: transform 0.12s ease;
  }

  .fruit-bubble.locked {
    transform: translate(-50%, -50%) scale(1.12);
    background: #fff9db;
    border-color: #ff9f1c;
    z-index: 5;
  }

  .fruit-icon {
    font-size: 32px;
    line-height: 1;
  }

  .fruit-word {
    font-size: 26px;
    font-weight: 900;
    letter-spacing: 0.04em;
  }

  .typed-part {
    color: #2ec4b6;
  }

  .rest-part {
    color: var(--ink);
  }

  .pop-burst {
    position: absolute;
    transform: translate(-50%, -50%);
    font-size: 34px;
    pointer-events: none;
    animation: burstOut 0.52s ease-out forwards;
  }

  .arcade-mascot {
    position: absolute;
    bottom: 8px;
    left: 50%;
    transform: translateX(-50%);
  }

  @keyframes burstOut {
    0% {
      opacity: 1;
      transform: translate(-50%, -50%) scale(0.7);
    }
    100% {
      opacity: 0;
      transform: translate(-50%, -85%) scale(1.6);
    }
  }
</style>

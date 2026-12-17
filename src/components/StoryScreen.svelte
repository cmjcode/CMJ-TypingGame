<script lang="ts">
  import { onDestroy, onMount, untrack } from 'svelte';
  import Mascot from './Mascot.svelte';
  import KeyboardGuide from './KeyboardGuide.svelte';
  import ConfettiBurst from './ConfettiBurst.svelte';
  import StoryScene from './scenes/StoryScene.svelte';
  import {
    applyKeystroke,
    createSession,
    getCurrentPrompt,
    getExpectedChar,
    summarizeSession,
    type LessonSummary,
    type TypingSessionState,
  } from '../lib/engine';
  import {
    PX_PER_KEY,
    buildStoryPlan,
    chapterAt,
    resumeAfterPause,
    smoothDamp,
    tokenAt,
    type Motion,
    type SceneState,
  } from '../lib/storyEngine';
  import { playCorrectNote, playFanfare, playSoftBoop, playWordSparkle, speakText, stopSpeech } from '../lib/audio';
  import { UI_TEXT } from '../lib/i18n';
  import type { MascotMood, PlayerProgress, StoryDef, TrackId } from '../lib/types';

  interface Props {
    story: StoryDef;
    level: TrackId;
    progress: PlayerProgress;
    onBack: () => void;
    onComplete: (summary: LessonSummary) => void;
  }

  let { story, level, progress, onBack, onComplete }: Props = $props();

  // The screen is remounted for every play-through, so these are fixed for its lifetime.
  const lang = untrack(() => progress.language);
  const plan = untrack(() => buildStoryPlan(story, level, lang));
  const px = untrack(() => PX_PER_KEY[level]);
  const t = UI_TEXT[lang];
  const worldLength = plan.totalChars * px;
  const tokens = plan.prompts.flatMap((p) => p.split(' '));

  /** card: narration is showing. play: typing moves the world. settle: the scene glides to a stop. */
  let phase = $state<'card' | 'play' | 'settle' | 'ending' | 'done'>('card');
  let session = $state.raw<TypingSessionState>(createSession(plan.prompts));
  let motion = $state.raw<Motion>({ value: 0, velocity: 0 });
  let time = $state(0);
  let mood = $state<MascotMood>('idle');
  let oops = $state(false);
  let wrongKey = $state<string | null>(null);
  let pressedKey = $state<string | null>(null);

  let pausedAt: number | null = null;
  let cardShownAt = 0;
  let lastFrame = 0;
  let rafId: number | null = null;
  const timers = new Map<string, ReturnType<typeof setTimeout>>();

  const chapter = $derived(chapterAt(plan, session.promptIndex));
  const expectedChar = $derived(phase === 'play' ? getExpectedChar(session) : null);
  const prompt = $derived(getCurrentPrompt(session));
  const token = $derived(tokenAt(plan.prompts, session.promptIndex, session.charIndex));
  const scene = $derived<SceneState>({
    ...token,
    distance: motion.value,
    worldLength,
    ratio: motion.value / worldLength,
    speed: Math.min(1, motion.velocity / 220),
    time,
    chapter,
    marks: plan.marks,
    tokens,
    oops,
  });
  const cardText = $derived(
    phase === 'ending' || phase === 'done'
      ? story.ending[lang]
      : chapter === 0
        ? `${story.intro[lang]} ${story.chapters[0].text[lang]}`
        : story.chapters[chapter].text[lang]
  );

  function later(name: string, ms: number, fn: () => void) {
    clearTimeout(timers.get(name));
    timers.set(name, setTimeout(fn, ms));
  }

  function setMood(next: MascotMood, ms: number) {
    mood = next;
    later('mood', ms, () => (mood = 'idle'));
  }

  function speakTarget() {
    const target = level === 'cubs' ? getExpectedChar(session) : getCurrentPrompt(session);
    if (target) speakText(target, lang, progress.voice_enabled);
  }

  function showCard(next: 'card' | 'ending') {
    phase = next;
    cardShownAt = Date.now();
    speakText(cardText, lang, progress.voice_enabled);
  }

  function continueStory() {
    if (phase === 'card') {
      if (pausedAt !== null) {
        session = resumeAfterPause(session, Date.now() - pausedAt);
        pausedAt = null;
      }
      phase = 'play';
      speakTarget();
    } else if (phase === 'ending') {
      phase = 'done';
      stopSpeech();
      onComplete(summarizeSession(session, level, Date.now()));
    }
  }

  function handleKeyDown(e: KeyboardEvent) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (phase === 'done') return; // the celebration dialog owns the keyboard now
    if (e.key === ' ' || e.key.startsWith('Arrow')) e.preventDefault();

    if (phase === 'card' || phase === 'ending') {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        // A quick typist may still be pressing keys when the card pops up.
        if (!e.repeat && Date.now() - cardShownAt > 600) continueStory();
      }
      return;
    }
    if (phase !== 'play' || e.repeat) return;

    const now = Date.now();
    const outcome = applyKeystroke(session, e.key, now);
    if (outcome.kind === 'ignored') return;
    const before = chapterAt(plan, session.promptIndex);
    session = outcome.state;
    pressedKey = e.key;
    later('pressed', 130, () => (pressedKey = null));

    if (outcome.kind === 'mistake') {
      playSoftBoop(progress.sound_enabled);
      wrongKey = e.key;
      oops = true;
      later('wrong', 400, () => {
        wrongKey = null;
        oops = false;
      });
      setMood('oops', 700);
      return;
    }

    wrongKey = null;
    oops = false;

    if (outcome.kind === 'lesson-complete') {
      playFanfare(progress.sound_enabled);
      mood = 'excited';
      clearTimeout(timers.get('mood'));
      phase = 'settle';
      later('phase', 1900, () => showCard('ending'));
      return;
    }

    if (outcome.kind === 'prompt-complete') {
      playWordSparkle(progress.sound_enabled);
      setMood('excited', 900);
      if (chapterAt(plan, session.promptIndex) !== before) {
        pausedAt = now;
        phase = 'settle';
        later('phase', 1500, () => showCard('card'));
      } else {
        speakTarget();
      }
      return;
    }

    playCorrectNote(session.streak, progress.sound_enabled);
    setMood('happy', 450);
    if (level === 'cubs') speakTarget();
  }

  function tick(ts: number) {
    const dt = lastFrame ? Math.min(0.05, (ts - lastFrame) / 1000) : 0;
    lastFrame = ts;
    time += dt;
    if (dt > 0) motion = smoothDamp(motion, session.correctCount * px, 0.5, dt);
    rafId = requestAnimationFrame(tick);
  }

  onMount(() => {
    window.addEventListener('keydown', handleKeyDown);
    rafId = requestAnimationFrame(tick);
    showCard('card');
  });

  onDestroy(() => {
    window.removeEventListener('keydown', handleKeyDown);
    if (rafId !== null) cancelAnimationFrame(rafId);
    timers.forEach((id) => clearTimeout(id));
    stopSpeech();
  });
</script>

<ConfettiBurst active={phase === 'ending'} />

<div class="story-layout" style={`--story: ${story.color}`}>
  <header class="hud-bar">
    <button class="pill-btn" onclick={onBack}>
      <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
        <path d="M11 3 L5 9 L11 15" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
      <span>{t.backToMap}</span>
    </button>
    <h2>{story.title[lang]}</h2>
    <div class="route" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(scene.ratio * 100)} aria-label={story.title[lang]}>
      <div class="route-fill" style={`width: ${scene.ratio * 100}%`}></div>
      {#each plan.marks as mark}
        <i class:reached={scene.ratio >= mark - 0.002} style={`left: ${mark * 100}%`}></i>
      {/each}
    </div>
  </header>

  <section class="stage">
    <StoryScene scene={story.scene} s={scene} mascot={progress.selected_mascot} hat={progress.equipped_hat} {mood} />

    {#if phase === 'card' || phase === 'ending' || phase === 'done'}
      <div class="card-veil">
        <div class="story-card">
          <Mascot mascot={progress.selected_mascot} hat={progress.equipped_hat} mood={phase === 'card' ? 'idle' : 'excited'} size={112} />
          <div class="story-copy">
            <span class="chapter-tag">
              {phase === 'card' ? `${t.storyChapter} ${chapter + 1} / 3` : t.storyEnd}
            </span>
            <p>{cardText}</p>
            <button class="pill-btn primary" onclick={continueStory} disabled={phase === 'done'}>
              {phase === 'card' ? t.storyGo : t.storyFinish}
              <kbd>{t.spacebar}</kbd>
            </button>
          </div>
        </div>
      </div>
    {/if}
  </section>

  <div class="prompt" class:big={level === 'cubs'} class:long={level === 'cheetahs'} aria-label={prompt}>
    {#if phase === 'play'}
      {#each prompt.split('') as ch, i}
        <span class="tile" class:done={i < session.charIndex} class:active={i === session.charIndex} class:wrong={oops && i === session.charIndex} class:gap={ch === ' '}>
          {#if ch === ' '}
            <svg width="20" height="12" viewBox="0 0 20 12" aria-hidden="true">
              <path d="M2 2 V10 H18 V2" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          {:else}
            {level === 'cubs' ? ch.toUpperCase() : ch}
          {/if}
        </span>
      {/each}
    {:else}
      <span class="hint">{story.subtitle[lang]}</span>
    {/if}
  </div>

  <KeyboardGuide {expectedChar} {wrongKey} {pressedKey} language={lang} compact />
</div>

<style>
  .story-layout {
    position: relative;
    z-index: 1;
    height: 100%;
    max-width: 1120px;
    margin: 0 auto;
    padding: 12px 20px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .hud-bar {
    display: flex;
    align-items: center;
    gap: 18px;
  }

  .hud-bar h2 {
    margin: 0;
    font-size: 23px;
    white-space: nowrap;
  }

  .route {
    position: relative;
    flex: 1;
    height: 16px;
    margin-right: 12px;
    border-radius: 99px;
    background: #ffffff;
    box-shadow: inset 0 2px 4px rgba(30, 82, 128, 0.18);
  }

  .route-fill {
    height: 100%;
    min-width: 16px;
    border-radius: 99px;
    background: var(--story);
  }

  .route i {
    position: absolute;
    top: 50%;
    width: 26px;
    height: 26px;
    margin: -13px 0 0 -13px;
    border-radius: 50%;
    background: #ffffff;
    border: 5px solid #c6dff0;
  }

  .route i.reached {
    background: #ffd23f;
    border-color: var(--story);
  }

  .stage {
    position: relative;
    flex: 1;
    min-height: 0;
    overflow: hidden;
    border-radius: 28px;
    border: 5px solid #ffffff;
    box-shadow: var(--shadow-soft);
  }

  .card-veil {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    padding: 14px;
    background: rgba(18, 44, 70, 0.34);
  }

  .story-card {
    display: flex;
    align-items: center;
    gap: 20px;
    max-width: 660px;
    padding: 18px 28px 20px 20px;
    border-radius: 28px;
    background: #ffffff;
    border: 5px solid var(--story);
    animation: popIn 0.3s ease-out;
  }

  .story-copy {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .chapter-tag {
    font-size: 14px;
    font-weight: 900;
    color: color-mix(in srgb, var(--story) 75%, #10202f);
  }

  .story-copy p {
    margin: 0 0 4px;
    font-size: 21px;
    font-weight: 800;
    line-height: 1.35;
  }

  .story-copy .pill-btn {
    font-size: 18px;
  }

  kbd {
    padding: 2px 10px;
    border-radius: 8px;
    background: rgba(255, 255, 255, 0.6);
    font: inherit;
    font-size: 13px;
  }

  .prompt {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    height: 66px;
    flex-shrink: 0;
  }

  .hint {
    font-size: 20px;
    font-weight: 800;
    color: #1f4e75;
  }

  .tile {
    display: grid;
    place-items: center;
    width: 48px;
    height: 54px;
    border-radius: 14px;
    background: #ffffff;
    border: 3px solid #cfe5f3;
    font-size: 31px;
    font-weight: 900;
  }

  .big .tile {
    width: 62px;
    height: 64px;
    font-size: 42px;
  }

  .long {
    gap: 2px;
  }

  .long .tile {
    flex: 0 1 28px;
    min-width: 0;
    height: 48px;
    border-width: 2px;
    border-radius: 9px;
    font-size: 25px;
  }

  .tile.gap {
    color: #8aa9c2;
  }

  .tile.done {
    background: #d8f5df;
    border-color: #74c98a;
    color: #1f7a3d;
  }

  .tile.active {
    background: #fff3c4;
    border-color: #f5a623;
    color: var(--ink);
    transform: translateY(-3px) scale(1.08);
  }

  .tile.wrong {
    background: #ffe1e1;
    border-color: #e63946;
  }
</style>

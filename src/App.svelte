<script lang="ts">
  import { onMount } from 'svelte';
  import JungleBackdrop from './components/JungleBackdrop.svelte';
  import HomeScreen from './components/HomeScreen.svelte';
  import LessonScreen from './components/LessonScreen.svelte';
  import FruitPopScreen from './components/FruitPopScreen.svelte';
  import CelebrationModal from './components/CelebrationModal.svelte';
  import ClosetModal from './components/ClosetModal.svelte';
  import { getNextLesson } from './lib/lessons';
  import { defaultProgress, loadProgress, saveLessonResult, updateSettings } from './lib/storage';
  import type { LessonSummary } from './lib/engine';
  import type { HatId, LessonDef, MascotId, PlayerProgress, TrackId } from './lib/types';

  let progress = $state<PlayerProgress>(defaultProgress());
  let selectedTrack = $state<TrackId>('cubs');
  let activeLesson = $state<LessonDef | null>(null);
  let lessonKey = $state(0);
  let showCloset = $state(false);
  let celebration = $state<{
    summary: LessonSummary;
    newlyUnlockedHats: HatId[];
  } | null>(null);

  onMount(async () => {
    try {
      progress = await loadProgress();
    } catch {
      progress = defaultProgress();
    }
  });

  async function persistSettings(patch: Partial<PlayerProgress>) {
    const next: PlayerProgress = { ...progress, ...patch };
    progress = next;
    try {
      progress = await updateSettings({
        selected_mascot: next.selected_mascot,
        equipped_hat: next.equipped_hat,
        language: next.language,
        sound_enabled: next.sound_enabled,
        voice_enabled: next.voice_enabled,
      });
    } catch {
      // keep optimistic local state
    }
  }

  function handleStartLesson(lesson: LessonDef) {
    celebration = null;
    activeLesson = lesson;
    lessonKey++;
  }

  async function handleLessonComplete(summary: LessonSummary) {
    if (!activeLesson) return;
    try {
      const outcome = await saveLessonResult(
        activeLesson.id,
        summary.stars,
        summary.accuracy,
        summary.wpm
      );
      progress = outcome.progress;
      celebration = {
        summary,
        newlyUnlockedHats: outcome.newly_unlocked_hats,
      };
    } catch {
      celebration = { summary, newlyUnlockedHats: [] };
    }
  }

  function handleReplay() {
    celebration = null;
    lessonKey++;
  }

  function handleNextLesson() {
    if (!activeLesson) return;
    const next = getNextLesson(activeLesson.id);
    if (next) {
      selectedTrack = next.track;
      handleStartLesson(next);
    } else {
      celebration = null;
      activeLesson = null;
    }
  }

  const hasNextLesson = $derived(activeLesson ? getNextLesson(activeLesson.id) !== null : false);
</script>

<JungleBackdrop />

{#if activeLesson === null}
  <HomeScreen
    {progress}
    {selectedTrack}
    onSelectTrack={(track) => (selectedTrack = track)}
    onStartLesson={handleStartLesson}
    onOpenCloset={() => (showCloset = true)}
    onToggleLanguage={() =>
      persistSettings({ language: progress.language === 'en' ? 'id' : 'en' })}
    onToggleSound={() => persistSettings({ sound_enabled: !progress.sound_enabled })}
    onToggleVoice={() => persistSettings({ voice_enabled: !progress.voice_enabled })}
  />
{:else if activeLesson.mode === 'arcade'}
  {#key lessonKey}
    <FruitPopScreen
      lesson={activeLesson}
      {progress}
      onBack={() => {
        celebration = null;
        activeLesson = null;
      }}
      onComplete={handleLessonComplete}
    />
  {/key}
{:else}
  {#key lessonKey}
    <LessonScreen
      lesson={activeLesson}
      {progress}
      onBack={() => {
        celebration = null;
        activeLesson = null;
      }}
      onComplete={handleLessonComplete}
    />
  {/key}
{/if}

{#if celebration}
  <CelebrationModal
    {progress}
    summary={celebration.summary}
    newlyUnlockedHats={celebration.newlyUnlockedHats}
    {hasNextLesson}
    onReplay={handleReplay}
    onNext={handleNextLesson}
    onBackToMap={() => {
      celebration = null;
      activeLesson = null;
    }}
  />
{/if}

{#if showCloset}
  <ClosetModal
    {progress}
    onSelectMascot={(id: MascotId) => persistSettings({ selected_mascot: id })}
    onSelectHat={(id: HatId | null) => persistSettings({ equipped_hat: id })}
    onClose={() => (showCloset = false)}
  />
{/if}

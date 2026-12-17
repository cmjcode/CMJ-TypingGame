<script lang="ts">
  import { onMount } from 'svelte';
  import JungleBackdrop from './components/JungleBackdrop.svelte';
  import HomeScreen from './components/HomeScreen.svelte';
  import LessonScreen from './components/LessonScreen.svelte';
  import FruitPopScreen from './components/FruitPopScreen.svelte';
  import StoryScreen from './components/StoryScreen.svelte';
  import CelebrationModal from './components/CelebrationModal.svelte';
  import ClosetModal from './components/ClosetModal.svelte';
  import UpdateBanner from './components/UpdateBanner.svelte';
  import { getNextLesson } from './lib/lessons';
  import { getNextStory } from './lib/stories';
  import { defaultProgress, loadProgress, saveLessonResult, updateSettings } from './lib/storage';
  import type { LessonSummary } from './lib/engine';
  import type { HatId, LessonDef, MascotId, PlayerProgress, StoryDef, TrackId } from './lib/types';

  let progress = $state<PlayerProgress>(defaultProgress());
  let selectedTrack = $state<TrackId>('cubs');
  let activeLesson = $state<LessonDef | null>(null);
  let activeStory = $state<StoryDef | null>(null);
  let showStories = $state(false);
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

  function handleStartStory(story: StoryDef) {
    celebration = null;
    activeStory = story;
    lessonKey++;
  }

  function backToMap() {
    celebration = null;
    activeLesson = null;
    activeStory = null;
  }

  async function handleLessonComplete(summary: LessonSummary) {
    const id = activeStory?.id ?? activeLesson?.id;
    if (!id) return;
    try {
      const outcome = await saveLessonResult(
        id,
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
    if (activeStory) {
      const nextStory = getNextStory(activeStory.id);
      if (nextStory) handleStartStory(nextStory);
      else backToMap();
      return;
    }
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

  const hasNextLesson = $derived(activeStory ? getNextStory(activeStory.id) !== null : activeLesson ? getNextLesson(activeLesson.id) !== null : false);
</script>

<JungleBackdrop />

{#if activeStory}
  {#key lessonKey}
    <StoryScreen
      story={activeStory}
      level={selectedTrack}
      {progress}
      onBack={backToMap}
      onComplete={handleLessonComplete}
    />
  {/key}
{:else if activeLesson === null}
  <HomeScreen
    {progress}
    {selectedTrack}
    {showStories}
    onSelectTrack={(track) => {
      selectedTrack = track;
      showStories = false;
    }}
    onShowStories={() => (showStories = true)}
    onSelectStoryLevel={(level) => (selectedTrack = level)}
    onStartStory={handleStartStory}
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
      onBack={backToMap}
      onComplete={handleLessonComplete}
    />
  {/key}
{:else}
  {#key lessonKey}
    <LessonScreen
      lesson={activeLesson}
      {progress}
      onBack={backToMap}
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
    isStory={activeStory !== null}
    onReplay={handleReplay}
    onNext={handleNextLesson}
    onBackToMap={backToMap}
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

<UpdateBanner language={progress.language} visible={activeLesson === null && activeStory === null && !showCloset} />

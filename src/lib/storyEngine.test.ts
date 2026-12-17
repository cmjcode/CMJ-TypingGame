import { describe, expect, it } from 'vitest';
import { applyKeystroke, createSession, summarizeSession } from './engine';
import { STORIES, getNextStory } from './stories';
import { buildStoryPlan, chapterAt, isFruitName, resumeAfterPause, smoothDamp, tokenAt } from './storyEngine';
import type { Language, TrackId } from './types';

const LANGS: Language[] = ['en', 'id'];
const LEVELS: TrackId[] = ['cubs', 'explorers', 'cheetahs'];

describe('story content', () => {
  it('has 8 unique stories with 3 typeable chapters per level and language', () => {
    expect(new Set(STORIES.map((s) => s.id)).size).toBe(8);
    for (const story of STORIES) {
      expect(story.chapters).toHaveLength(3);
      for (const lang of LANGS) {
        expect(story.intro[lang] && story.ending[lang] && story.title[lang]).toBeTruthy();
        for (const ch of story.chapters) {
          expect(ch.text[lang]).toBeTruthy();
          for (const level of LEVELS) {
            const prompts = ch.prompts[level][lang];
            expect(prompts.length).toBeGreaterThan(0);
            for (const p of prompts) {
              const where = `${story.id}/${level}/${lang}: "${p}"`;
              expect(p, where).toMatch(level === 'cheetahs' ? /^[a-z]+( [a-z]+)*$/ : /^[a-z]+$/);
              if (level === 'cubs') expect(p.length, where).toBeLessThanOrEqual(5);
              if (level === 'cheetahs') expect(p.length, where).toBeLessThanOrEqual(34);
            }
          }
        }
      }
    }
  });

  it('shows the fruit that is being typed in the river', () => {
    const river = STORIES.find((s) => s.scene === 'river')!;
    for (const ch of river.chapters)
      for (const lang of LANGS)
        for (const word of [...ch.prompts.cubs[lang], ...ch.prompts.explorers[lang]])
          expect(isFruitName(word), word).toBe(true);
  });

  it('walks to the next story and stops at the last one', () => {
    expect(getNextStory(STORIES[0].id)?.id).toBe(STORIES[1].id);
    expect(getNextStory(STORIES[7].id)).toBeNull();
  });
});

describe('story plan', () => {
  it('maps prompts to chapters and ends exactly at 1', () => {
    for (const story of STORIES) {
      for (const level of LEVELS) {
        const plan = buildStoryPlan(story, level, 'id');
        expect(plan.marks).toHaveLength(3);
        expect(plan.marks[2]).toBe(1);
        expect(plan.marks[0]).toBeLessThan(plan.marks[1]);
        expect(chapterAt(plan, 0)).toBe(0);
        expect(chapterAt(plan, plan.chapterStarts[1])).toBe(1);
        expect(chapterAt(plan, plan.prompts.length - 1)).toBe(2);
      }
    }
  });

  it('splits sentences into word tokens', () => {
    const prompts = ['ab cd', 'ef'];
    expect(tokenAt(prompts, 0, 0)).toEqual({ unit: 0, units: 3, text: 'ab', typed: 0 });
    expect(tokenAt(prompts, 0, 2)).toEqual({ unit: 0, units: 3, text: 'ab', typed: 2 });
    expect(tokenAt(prompts, 0, 4)).toEqual({ unit: 1, units: 3, text: 'cd', typed: 1 });
    expect(tokenAt(prompts, 1, 1)).toEqual({ unit: 2, units: 3, text: 'ef', typed: 1 });
    expect(tokenAt(prompts, 2, 0)).toEqual({ unit: 3, units: 3, text: '', typed: 0 });
  });
});

describe('world movement', () => {
  it('moves toward the typed distance without overshoot, then stops', () => {
    let m = { value: 0, velocity: 0 };
    let prev = 0;
    for (let i = 0; i < 300; i++) {
      m = smoothDamp(m, 320, 0.4, 1 / 60);
      expect(m.value).toBeGreaterThanOrEqual(prev);
      expect(m.value).toBeLessThanOrEqual(320);
      prev = m.value;
    }
    expect(m).toEqual({ value: 320, velocity: 0 });
  });

  it('never moves when nothing is typed', () => {
    expect(smoothDamp({ value: 50, velocity: 0 }, 50, 0.4, 1 / 60)).toEqual({ value: 50, velocity: 0 });
  });
});

describe('story pause', () => {
  it('does not count story card time toward WPM', () => {
    let s = createSession(['aaaaa', 'aaaaa']);
    for (let i = 0; i < 5; i++) s = applyKeystroke(s, 'a', i * 1000).state;
    const noPause = s;
    s = resumeAfterPause(s, 60_000);
    for (let i = 5; i < 10; i++) s = applyKeystroke(s, 'a', 60_000 + i * 1000).state;
    let t = noPause;
    for (let i = 5; i < 10; i++) t = applyKeystroke(t, 'a', i * 1000).state;
    expect(summarizeSession(s, 'explorers', 0).wpm).toBe(summarizeSession(t, 'explorers', 0).wpm);
  });

  it('leaves an unstarted session alone', () => {
    expect(resumeAfterPause(createSession(['a']), 5000).startedAtMs).toBeNull();
  });
});

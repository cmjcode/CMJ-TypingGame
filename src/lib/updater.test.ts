import { describe, expect, it, vi } from 'vitest';
import type { DownloadEvent, Update } from '@tauri-apps/plugin-updater';
import { createProgressTracker, findUpdate } from './updater';

describe('findUpdate', () => {
  it('returns the update when one is announced', async () => {
    const update = { version: '1.0.3' } as Update;
    expect(await findUpdate(async () => update, true)).toBe(update);
  });

  it('stays silent when offline or when the manifest is missing', async () => {
    expect(await findUpdate(async () => Promise.reject(new Error('offline')), true)).toBeNull();
  });

  it('does not contact GitHub outside the desktop app', async () => {
    const checker = vi.fn();
    expect(await findUpdate(checker, false)).toBeNull();
    expect(checker).not.toHaveBeenCalled();
  });
});

describe('createProgressTracker', () => {
  const progress = (chunkLength: number): DownloadEvent => ({
    event: 'Progress',
    data: { chunkLength },
  });

  it('accumulates chunks into a percentage', () => {
    const track = createProgressTracker();
    expect(track({ event: 'Started', data: { contentLength: 200 } })).toBe(0);
    expect(track(progress(50))).toBe(25);
    expect(track(progress(50))).toBe(50);
    expect(track({ event: 'Finished' })).toBe(100);
  });

  it('never exceeds 100 and reports null when the size is unknown', () => {
    const over = createProgressTracker();
    over({ event: 'Started', data: { contentLength: 10 } });
    expect(over(progress(50))).toBe(100);

    const unknown = createProgressTracker();
    expect(unknown({ event: 'Started', data: {} })).toBeNull();
    expect(unknown(progress(50))).toBeNull();
  });
});

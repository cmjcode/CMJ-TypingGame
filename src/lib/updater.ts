import { check, type DownloadEvent, type Update } from '@tauri-apps/plugin-updater';
import { isTauriRuntime } from './storage';

const CHECK_TIMEOUT_MS = 15_000;

/**
 * Looks for a newer release on GitHub. Any failure (offline, no manifest, no build
 * for this CPU) counts as "no update" so the game itself is never interrupted.
 */
export async function findUpdate(
  checker: () => Promise<Update | null> = () => check({ timeout: CHECK_TIMEOUT_MS }),
  enabled = isTauriRuntime()
): Promise<Update | null> {
  if (!enabled) return null;
  try {
    return await checker();
  } catch (err) {
    console.warn('Update check skipped:', err);
    return null;
  }
}

/** Turns download events into 0-100, or null while the total size is unknown. */
export function createProgressTracker(): (event: DownloadEvent) => number | null {
  let total = 0;
  let received = 0;
  return (event) => {
    if (event.event === 'Started') total = event.data.contentLength ?? 0;
    if (event.event === 'Progress') received += event.data.chunkLength;
    if (event.event === 'Finished') return 100;
    return total > 0 ? Math.min(100, Math.round((received / total) * 100)) : null;
  };
}

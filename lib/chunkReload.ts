/**
 * Recovery for a JavaScript chunk that failed to download.
 *
 * Next.js splits the site's JS into chunks. If one doesn't arrive (a dropped
 * mobile connection, or Googlebot's renderer skipping a file to save budget),
 * hydration throws a ChunkLoadError and the error boundary replaces the whole
 * page. Google's live test caught exactly this on /service-areas/tampa: the
 * rendered page was the "critical error" screen and was flagged as a Soft 404.
 *
 * A missing chunk is nearly always transient, so the boundaries reload the page
 * once instead of showing an error. The timestamp guard stops a reload loop when
 * the chunk is genuinely gone (e.g. a stale tab after a deploy that the reload
 * still can't fix) — the normal error screen shows on the second failure.
 */

const RELOAD_KEY = "dcsi_chunk_reload_at";
/** A second failure inside this window means the reload didn't help. */
const RETRY_WINDOW_MS = 30_000;

export function isChunkLoadError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  return (
    error.name === "ChunkLoadError" ||
    /Loading (CSS )?chunk [\w-]+ failed/i.test(error.message) ||
    /Failed to fetch dynamically imported module/i.test(error.message)
  );
}

/** Reloads the page unless it already did so recently. Returns whether it reloaded. */
export function reloadOnceForChunkError(): boolean {
  try {
    const last = Number(sessionStorage.getItem(RELOAD_KEY) ?? 0);
    if (Date.now() - last < RETRY_WINDOW_MS) return false;
    sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
  } catch {
    // Storage blocked — no way to guard against a loop, so don't risk one.
    return false;
  }
  window.location.reload();
  return true;
}

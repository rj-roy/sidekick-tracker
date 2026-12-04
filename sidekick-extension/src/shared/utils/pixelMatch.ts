export const TRANSPARENT_GIF =
  "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

export const TRACK_SRC_RE = /\/api\/track\/([A-Za-z0-9_-]{43})\.gif/i;
export const TRACK_TOKEN_RE = /^[A-Za-z0-9_-]{43}$/;
export const SENT_HASH_RE = /^#sent(?:\/|$)/i;
export const GUARD_SYNC_EVENT = "__sidekick_guard_sync";
export const GUARD_READY_EVENT = "__sidekick_guard_ready";

export const isSentContextHash = (hash: string): boolean =>
  SENT_HASH_RE.test(hash || "");

export const extractTrackingToken = (value: string): string | null => {
  if (!value) return null;

  let candidate = value;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const match = candidate.match(TRACK_SRC_RE);
    if (match?.[1]) return match[1];

    try {
      const decoded = decodeURIComponent(candidate);
      if (decoded === candidate) return null;
      candidate = decoded;
    } catch {
      return null;
    }
  }

  return candidate.match(TRACK_SRC_RE)?.[1] ?? null;
};

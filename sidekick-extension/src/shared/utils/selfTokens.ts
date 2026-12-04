import { TRACK_TOKEN_RE } from "./pixelMatch";

const SELF_TOKENS_KEY = "selfTrackingTokens";
const DRAFTS_KEY = "trackedDrafts";
const MAX_SELF_TOKENS = 200;

const normalizeTokens = (tokens: unknown[]): string[] => {
  const seen = new Set<string>();
  const out: string[] = [];

  for (const item of tokens) {
    if (typeof item !== "string" || !TRACK_TOKEN_RE.test(item) || seen.has(item)) {
      continue;
    }
    seen.add(item);
    out.push(item);
    if (out.length >= MAX_SELF_TOKENS) break;
  }

  return out;
};

export const getSelfTokens = async (): Promise<string[]> => {
  const localStored = (await browser.storage.local.get(SELF_TOKENS_KEY)) as {
    selfTrackingTokens?: unknown;
  };
  const localTokens = Array.isArray(localStored.selfTrackingTokens)
    ? normalizeTokens(localStored.selfTrackingTokens)
    : [];

  if (localTokens.length > 0) return localTokens;

  const syncStored = (await browser.storage.sync.get(DRAFTS_KEY)) as {
    trackedDrafts?: Array<{ trackingToken?: unknown; status?: unknown }>;
  };
  const seeded = Array.isArray(syncStored.trackedDrafts)
    ? normalizeTokens(
        [...syncStored.trackedDrafts]
          .reverse()
          .filter((draft) => draft?.status === "sent" || draft?.status === "opened")
          .map((draft) => draft?.trackingToken),
      )
    : [];

  if (seeded.length > 0) {
    await browser.storage.local.set({ [SELF_TOKENS_KEY]: seeded });
  }

  return seeded;
};

export const addSelfToken = async (token: string): Promise<string[]> => {
  if (!TRACK_TOKEN_RE.test(token)) return getSelfTokens();

  const existing = await getSelfTokens();
  const next = normalizeTokens([token, ...existing]);
  await browser.storage.local.set({ [SELF_TOKENS_KEY]: next });
  return next;
};

export const SELF_TOKENS_STORAGE_KEY = SELF_TOKENS_KEY;

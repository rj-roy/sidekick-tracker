import { SET_SENT_VIEW } from "@/shared/constants/api";
import { isSentContextHash } from "@/shared/utils/pixelMatch";

export const isGmailSentView = (): boolean =>
  isSentContextHash(window.location.hash || "");

type SentViewListener = (active: boolean) => void;

const listeners = new Set<SentViewListener>();
let lastActive: boolean | null = null;
let lastHref = "";
let initialized = false;

const notifyExtension = (active: boolean): void => {
  void browser.runtime
    .sendMessage({ type: SET_SENT_VIEW, active })
    .catch(() => {});
};

const sync = (): void => {
  const href = window.location.href;
  const active = isGmailSentView();
  const activeChanged = active !== lastActive;
  const hrefChanged = href !== lastHref;

  if (!activeChanged && !hrefChanged) return;

  lastActive = active;
  lastHref = href;

  if (activeChanged) {
    notifyExtension(active);
  }

  listeners.forEach((listener) => listener(active));
};

export const onSentViewChange = (listener: SentViewListener): (() => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const initSentViewWatcher = (): void => {
  if (initialized) return;
  initialized = true;

  sync();
  window.addEventListener("hashchange", sync);
  window.addEventListener("popstate", sync);

  const nav = (
    window as Window & {
      navigation?: { addEventListener?: (type: string, cb: () => void) => void };
    }
  ).navigation;
  nav?.addEventListener?.("navigatesuccess", sync);

  window.setInterval(sync, 500);
};

import {
  extractTrackingToken,
  GUARD_READY_EVENT,
  GUARD_SYNC_EVENT,
  TRANSPARENT_GIF,
} from "@/shared/utils/pixelMatch";
import {
  getSelfTokens,
  SELF_TOKENS_STORAGE_KEY,
} from "@/shared/utils/selfTokens";
import { EDITOR_SELECTOR } from "./selectors";
import { isGmailSentView, onSentViewChange } from "./sentView";

let ownTokens = new Set<string>();

const syncToMainWorld = (): void => {
  window.dispatchEvent(
    new CustomEvent(GUARD_SYNC_EVENT, {
      detail: { tokens: Array.from(ownTokens) },
    }),
  );
};

const refreshOwnTokens = async (): Promise<void> => {
  try {
    const tokens = await getSelfTokens();
    ownTokens = new Set(tokens);
    syncToMainWorld();
    sweep(document);
  } catch {
    // Ignore transient storage errors during context teardown.
  }
};

const tokenFromImage = (img: HTMLImageElement): string | null => {
  const sources = [
    img.getAttribute("src") ?? "",
    img.getAttribute("srcset") ?? "",
    img.currentSrc,
  ];

  for (const source of sources) {
    const token = extractTrackingToken(source);
    if (token) return token;
  }

  return null;
};

const neutralize = (img: HTMLImageElement): void => {
  // Never touch the composer: that pixel must remain intact for outgoing mail.
  if (img.closest(EDITOR_SELECTOR)) return;

  const token = tokenFromImage(img);
  if (!token) return;

  // Block any tracked pixel in Sent/Drafts/Scheduled views, and block the sender's
  // own tracked tokens anywhere in Gmail (e.g. Search, All Mail, reply threads)
  // while leaving a receiver's incoming mail pixels untouched.
  if (!isGmailSentView() && !ownTokens.has(token)) return;

  img.dataset.sidekickNeutralized = "1";
  // A srcset candidate can override src, so remove it before replacing the URL.
  img.removeAttribute("srcset");
  img.src = TRANSPARENT_GIF;
};

const sweep = (root: ParentNode): void => {
  root.querySelectorAll<HTMLImageElement>("img").forEach(neutralize);
};

export const initSelfOpenGuard = (): void => {
  void refreshOwnTokens();
  sweep(document);

  onSentViewChange(() => {
    sweep(document);
  });

  window.addEventListener(GUARD_READY_EVENT, syncToMainWorld);

  window.addEventListener("hashchange", () => {
    sweep(document);
  });

  browser.storage.onChanged.addListener((changes, areaName) => {
    if (areaName === "local" && changes[SELF_TOKENS_STORAGE_KEY]) {
      const next = changes[SELF_TOKENS_STORAGE_KEY].newValue;
      ownTokens = new Set(Array.isArray(next) ? next : []);
      syncToMainWorld();
      sweep(document);
    }
  });

  const observer = new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (
        m.type === "attributes" &&
        m.target instanceof HTMLImageElement
      ) {
        neutralize(m.target);
        continue;
      }

      m.addedNodes.forEach((node) => {
        if (node instanceof HTMLImageElement) neutralize(node);
        else if (node instanceof HTMLElement) sweep(node);
      });
    }
  });

  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["src", "srcset"],
    childList: true,
    subtree: true,
  });
};

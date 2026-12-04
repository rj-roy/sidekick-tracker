import { defineContentScript } from "#imports";
import { EDITOR_SELECTOR } from "@/feature/email-tracking/content/selectors";
import {
  extractTrackingToken,
  GUARD_READY_EVENT,
  GUARD_SYNC_EVENT,
  isSentContextHash,
  TRANSPARENT_GIF,
} from "@/shared/utils/pixelMatch";

declare global {
  interface Window {
    __sidekickMainGuardStarted?: boolean;
  }
}

export default defineContentScript({
  matches: ["https://mail.google.com/*"],
  runAt: "document_start",
  world: "MAIN",

  main() {
    if (window.__sidekickMainGuardStarted) return;
    window.__sidekickMainGuardStarted = true;

    let ownTokens = new Set<string>();

    window.addEventListener(GUARD_SYNC_EVENT, (event) => {
      const detail = (event as CustomEvent<{ tokens?: unknown }>).detail;
      if (Array.isArray(detail?.tokens)) {
        ownTokens = new Set(
          detail.tokens.filter((t): t is string => typeof t === "string"),
        );
      }
    });

    window.dispatchEvent(new CustomEvent(GUARD_READY_EVENT));

    const shouldBlockImageSource = (
      img: HTMLImageElement,
      value: string,
    ): boolean => {
      if (img.closest(EDITOR_SELECTOR)) return false;

      const token = extractTrackingToken(value);
      if (!token) return false;

      return isSentContextHash(window.location.hash) || ownTokens.has(token);
    };

    const srcDescriptor = Object.getOwnPropertyDescriptor(
      HTMLImageElement.prototype,
      "src",
    );
    const nativeSrcSet = srcDescriptor?.set;
    const nativeSetAttribute = Element.prototype.setAttribute;

    const neutralizeImage = (img: HTMLImageElement): void => {
      if (img.closest(EDITOR_SELECTOR)) return;

      const sources = [
        img.getAttribute("src") ?? "",
        img.getAttribute("srcset") ?? "",
        img.currentSrc,
      ];

      let matched = false;
      for (const source of sources) {
        const token = extractTrackingToken(source);
        if (token && (isSentContextHash(window.location.hash) || ownTokens.has(token))) {
          matched = true;
          break;
        }
      }

      if (!matched) return;

      img.dataset.sidekickNeutralized = "1";
      img.removeAttribute("srcset");
      if (nativeSrcSet) {
        nativeSrcSet.call(img, TRANSPARENT_GIF);
      } else {
        nativeSetAttribute.call(img, "src", TRANSPARENT_GIF);
      }
    };

    const sweepSubtree = (root: Element): void => {
      if (root instanceof HTMLImageElement) {
        neutralizeImage(root);
        return;
      }

      const imgs = root.getElementsByTagName("img");
      for (let i = 0; i < imgs.length; i += 1) {
        const img = imgs[i];
        if (img) neutralizeImage(img);
      }
    };

    if (nativeSrcSet) {
      Object.defineProperty(HTMLImageElement.prototype, "src", {
        ...srcDescriptor,
        set(this: HTMLImageElement, value: string) {
          if (typeof value === "string" && shouldBlockImageSource(this, value)) {
            this.dataset.sidekickNeutralized = "1";
            this.removeAttribute("srcset");
            nativeSrcSet.call(this, TRANSPARENT_GIF);
            return;
          }
          nativeSrcSet.call(this, value);
        },
      });
    }

    Element.prototype.setAttribute = function (
      this: Element,
      name: string,
      value: string,
    ): void {
      if (this instanceof HTMLImageElement) {
        const lower = name.toLowerCase();
        if (
          (lower === "src" || lower === "srcset") &&
          shouldBlockImageSource(this, value)
        ) {
          this.dataset.sidekickNeutralized = "1";
          if (lower === "src") {
            nativeSetAttribute.call(this, "src", TRANSPARENT_GIF);
          }
          return;
        }
      }

      nativeSetAttribute.call(this, name, value);
    };

    const innerHtmlDescriptor = Object.getOwnPropertyDescriptor(
      Element.prototype,
      "innerHTML",
    );
    if (innerHtmlDescriptor?.set) {
      const nativeInnerHtmlSet = innerHtmlDescriptor.set;
      Object.defineProperty(Element.prototype, "innerHTML", {
        ...innerHtmlDescriptor,
        set(this: Element, value: string) {
          nativeInnerHtmlSet.call(this, value);
          if (this.isConnected) {
            sweepSubtree(this);
          }
        },
      });
    }

    const nativeInsertAdjacentHTML = Element.prototype.insertAdjacentHTML;
    Element.prototype.insertAdjacentHTML = function (
      this: Element,
      position: InsertPosition,
      html: string,
    ): void {
      nativeInsertAdjacentHTML.call(this, position, html);
      if (this.isConnected) {
        sweepSubtree(this.parentElement ?? this);
      }
    };

    const sweepInserted = (parent: Node, node: Node): void => {
      if (!parent.isConnected) return;
      if (node instanceof Element) {
        sweepSubtree(node);
      } else if (node instanceof DocumentFragment && parent instanceof Element) {
        sweepSubtree(parent);
      }
    };

    const nativeAppendChild = Node.prototype.appendChild;
    Node.prototype.appendChild = function <T extends Node>(
      this: Node,
      node: T,
    ): T {
      const result = nativeAppendChild.call(this, node) as T;
      sweepInserted(this, node);
      return result;
    };

    const nativeInsertBefore = Node.prototype.insertBefore;
    Node.prototype.insertBefore = function <T extends Node>(
      this: Node,
      node: T,
      child: Node | null,
    ): T {
      const result = nativeInsertBefore.call(this, node, child) as T;
      sweepInserted(this, node);
      return result;
    };
  },
});

import { CLIENT_BASE_URL } from "@/shared/constants/api";
import { TRACK_TOKEN_RE } from "./pixelMatch";

const WEB_HOST = (() => {
  try {
    return new URL(CLIENT_BASE_URL).hostname;
  } catch {
    return "";
  }
})();

const SENT_REQUEST_DOMAINS = Array.from(
  new Set([WEB_HOST, "googleusercontent.com"].filter(Boolean)),
);

const SELF_TOKEN_RULE_BASE = 1_000_000;
const MAX_TOKEN_RULES = 200;

const sentRuleIdsFor = (tabId: number): [number, number] => [
  tabId * 2,
  tabId * 2 + 1,
];

let latestSelfTokens: string[] = [];
let syncQueue: Promise<void> = Promise.resolve();

export const enableSentViewBlock = async (tabId: number): Promise<void> => {
  if (
    tabId <= 0 ||
    tabId * 2 + 1 >= SELF_TOKEN_RULE_BASE ||
    SENT_REQUEST_DOMAINS.length === 0
  ) {
    return;
  }

  const [plainId, encodedId] = sentRuleIdsFor(tabId);

  try {
    await browser.declarativeNetRequest.updateSessionRules({
      removeRuleIds: [plainId, encodedId],
      addRules: [
        {
          id: plainId,
          priority: 1,
          action: { type: "block" },
          condition: {
            tabIds: [tabId],
            initiatorDomains: ["mail.google.com"],
            requestDomains: SENT_REQUEST_DOMAINS,
            urlFilter: "/api/track/",
            resourceTypes: ["image"],
          },
        },
        {
          id: encodedId,
          priority: 1,
          action: { type: "block" },
          condition: {
            tabIds: [tabId],
            initiatorDomains: ["mail.google.com"],
            requestDomains: SENT_REQUEST_DOMAINS,
            urlFilter: "%2Fapi%2Ftrack%2F",
            resourceTypes: ["image"],
          },
        },
      ],
    });
  } catch (error) {
    console.error("[background] failed to enable sent-view pixel block:", error);
  }
};

export const disableSentViewBlock = async (tabId: number): Promise<void> => {
  if (tabId <= 0 || tabId * 2 + 1 >= SELF_TOKEN_RULE_BASE) return;

  try {
    await browser.declarativeNetRequest.updateSessionRules({
      removeRuleIds: sentRuleIdsFor(tabId),
    });
  } catch (error) {
    console.error("[background] failed to disable sent-view pixel block:", error);
  }
};

export const syncSelfTokenBlockRules = (tokens: string[]): Promise<void> => {
  latestSelfTokens = tokens;

  syncQueue = syncQueue
    .catch(() => {})
    .then(async () => {
      try {
        const existing = await browser.declarativeNetRequest.getSessionRules();
        const removeRuleIds = existing
          .map((rule) => rule.id)
          .filter((id) => id >= SELF_TOKEN_RULE_BASE);

        const uniqueTokens = Array.from(
          new Set(latestSelfTokens.filter((token) => TRACK_TOKEN_RE.test(token))),
        ).slice(0, MAX_TOKEN_RULES);

        const addRules = uniqueTokens.map((token, index) => ({
          id: SELF_TOKEN_RULE_BASE + index,
          priority: 1,
          action: { type: "block" as const },
          condition: {
            initiatorDomains: ["mail.google.com"],
            urlFilter: token,
            resourceTypes: ["image" as const],
          },
        }));

        await browser.declarativeNetRequest.updateSessionRules({
          removeRuleIds,
          addRules,
        });
      } catch (error) {
        console.error("[background] failed to sync self-token pixel rules:", error);
      }
    });

  return syncQueue;
};

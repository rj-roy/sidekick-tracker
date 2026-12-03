import "server-only";
import { cache } from "react";
import { signedFetch } from "@/lib/server/signedFetch";
import type { UserSettingsData } from "@/types/settingsTypes";

export const getSettings = cache(async (): Promise<UserSettingsData | null> => {
  try {
    const res = await signedFetch<UserSettingsData>("/users/me/settings", undefined, {
      method: "GET",
      redirectOnAuthError: false,
    });

    return res.success ? (res.data ?? null) : null;
  } catch {
    return null;
  }
});

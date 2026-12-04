import type {
  NotificationPreferences,
  ProfileUpdate,
  TrackingPreferences,
  UserProfile,
} from "@/types/settingsTypes";

type ApiEnvelope<T> = {
  success?: boolean;
  message: string;
  data?: T;
};

const request = async <T>(path: string, init: RequestInit = {}): Promise<T> => {
  let res: Response;
  try {
    res = await fetch(path, {
      credentials: "include",
      cache: "no-store",
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init.headers ?? {}),
      },
    });
  } catch {
    throw new Error("Could not connect to the server. Check your connection and try again.");
  }

  const body = (await res.json().catch(() => null)) as ApiEnvelope<T> | null;

  if (!res.ok || !body?.success) {
    throw new Error(body?.message || "Request failed");
  }

  return body.data as T;
};

export const settingsApi = {
  updateProfile: (update: ProfileUpdate) =>
    request<UserProfile>("/api/settings/profile", {
      method: "PATCH",
      body: JSON.stringify(update),
    }),

  updatePreferences: (update: {
    trackingPreferences?: Partial<TrackingPreferences>;
    notificationPreferences?: Partial<NotificationPreferences>;
  }) =>
    request<{
      trackingPreferences: TrackingPreferences;
      notificationPreferences: NotificationPreferences;
    }>("/api/settings/preferences", {
      method: "PATCH",
      body: JSON.stringify(update),
    }),

  disconnectAccount: (provider: string) =>
    request<unknown>(`/api/settings/connected-accounts/${provider}`, { method: "DELETE" }),

  deleteAccount: () => request<unknown>("/api/settings/account", { method: "DELETE" }),
};

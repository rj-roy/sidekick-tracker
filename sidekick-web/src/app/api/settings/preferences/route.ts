import { signedFetch } from "@/lib/server/signedFetch";
import { NextResponse } from "next/server";
import type { NotificationPreferences, TrackingPreferences } from "@/types/settingsTypes";

export async function PATCH(req: Request) {
  let body: {
    trackingPreferences?: Partial<TrackingPreferences>;
    notificationPreferences?: Partial<NotificationPreferences>;
  };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, message: "Invalid body" }, { status: 400 });
  }

  const res = await signedFetch<{
    trackingPreferences: TrackingPreferences;
    notificationPreferences: NotificationPreferences;
  }>("/users/me/preferences", req, {
    method: "PATCH",
    body,
    redirectOnAuthError: false,
  });

  if (!res.success) {
    return NextResponse.json({ success: false, message: res.message }, { status: 401 });
  }

  return NextResponse.json({
    success: true,
    message: res.message ?? "Preferences updated",
    ...(res.data ? { data: res.data } : {}),
  });
}

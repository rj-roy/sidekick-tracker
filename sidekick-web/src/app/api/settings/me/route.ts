import { signedFetch } from "@/lib/server/signedFetch";
import { NextResponse } from "next/server";
import type { UserSettingsData } from "@/types/settingsTypes";

export async function GET(req: Request) {
  const res = await signedFetch<UserSettingsData>("/users/me/settings", req, {
    method: "GET",
    redirectOnAuthError: false,
  });

  if (!res.success) {
    return NextResponse.json({ success: false, message: res.message }, { status: 401 });
  }

  return NextResponse.json({
    success: true,
    message: res.message ?? "Settings fetched",
    ...(res.data ? { data: res.data } : {}),
  });
}

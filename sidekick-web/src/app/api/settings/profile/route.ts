import { signedFetch } from "@/lib/server/signedFetch";
import { NextResponse } from "next/server";
import type { ProfileUpdate, UserProfile } from "@/types/settingsTypes";

export async function PATCH(req: Request) {
  let body: ProfileUpdate;

  try {
    body = (await req.json()) as ProfileUpdate;
  } catch {
    return NextResponse.json({ success: false, message: "Invalid body" }, { status: 400 });
  }

  const res = await signedFetch<UserProfile>("/users/me/profile", req, {
    method: "PATCH",
    body,
    redirectOnAuthError: false,
  });

  if (!res.success) {
    return NextResponse.json({ success: false, message: res.message }, { status: 401 });
  }

  return NextResponse.json({
    success: true,
    message: res.message ?? "Profile updated",
    ...(res.data ? { data: res.data } : {}),
  });
}

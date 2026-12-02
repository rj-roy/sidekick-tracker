import { deleteCookie } from "@/lib/cookies";
import { signedFetch } from "@/lib/server/signedFetch";
import { NextResponse } from "next/server";

export async function DELETE(req: Request) {
  const res = await signedFetch("/users/me", req, {
    method: "DELETE",
    redirectOnAuthError: false,
  });

  if (!res.success) {
    return NextResponse.json({ success: false, message: res.message }, { status: 401 });
  }

  await deleteCookie("OG_L");
  await deleteCookie("T_ls_");
  await deleteCookie("_ms__i");
  await deleteCookie("o_bh_h");

  return NextResponse.json({
    success: true,
    message: res.message ?? "Account deleted",
  });
}

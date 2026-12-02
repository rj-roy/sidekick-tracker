import { signedFetch } from "@/lib/server/signedFetch";
import { NextResponse } from "next/server";

export async function DELETE(
  req: Request,
  ctx: { params: Promise<{ provider: string }> },
) {
  const { provider } = await ctx.params;

  if (provider !== "google") {
    return NextResponse.json(
      { success: false, message: "Provider is not supported" },
      { status: 400 },
    );
  }

  const res = await signedFetch(`/users/me/connected-accounts/${provider}`, req, {
    method: "DELETE",
    redirectOnAuthError: false,
  });

  if (!res.success) {
    return NextResponse.json({ success: false, message: res.message }, { status: 401 });
  }

  return NextResponse.json({
    success: true,
    message: res.message ?? "Account disconnected",
    ...(res.data ? { data: res.data } : {}),
  });
}

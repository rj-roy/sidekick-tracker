import { signedFetch } from "@/lib/server/signedFetch";
import { NextResponse } from "next/server";

export async function DELETE(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const { id } = await ctx.params;
  const res = await signedFetch(
    `/tracking/${encodeURIComponent(id)}`,
    req,
    {
      method: "DELETE",
      redirectOnAuthError: false,
    },
  );

  if (!res.success) {
    return NextResponse.json(
      { success: false, message: res.message },
      { status: 401 },
    );
  }

  return NextResponse.json({
    success: true,
    message: res.message ?? "Tracked email deleted",
  });
}

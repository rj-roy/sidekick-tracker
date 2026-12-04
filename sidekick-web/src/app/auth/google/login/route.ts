import { signedFetch } from "@/lib/server/signedFetch";
import { cookieOptions } from "@/lib/cookies";
import { AuthRes } from "@/types/authTypes";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const res = await signedFetch("/auth/google/login", req, {
    redirectOnAuthError: false,
  });

  const data = res.data as AuthRes | undefined;

  if (!res.success || !data?.url || !data?.states) {
    const message = encodeURIComponent(res.message || "auth-error");
    return NextResponse.redirect(
      new URL(`${process.env.CLIENT_BASE}/auth/error?message=${message}`),
    );
  }

  const cookieMaxAge = 10 * 60;
  const response = NextResponse.redirect(data.url);

  for (const [name, value] of Object.entries(data.states)) {
    response.cookies.set(name, value, cookieOptions(cookieMaxAge));
  }

  return response;
}

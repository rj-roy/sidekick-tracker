import { signedFetch } from "@/lib/server/signedFetch";
import { cookieOptions, getCookie } from "@/lib/cookies";
import { NextResponse } from "next/server";

const OAUTH_STATE_COOKIES = ["_ms__i", "o_bh_h"] as const;
const SESSION_COOKIE_MAX_AGE_SECONDS = 604_800;

const redirectWithClearedOAuthCookies = (targetUrl: string): NextResponse => {
  const response = NextResponse.redirect(new URL(targetUrl));
  for (const name of OAUTH_STATE_COOKIES) {
    response.cookies.delete(name);
  }
  return response;
};

export async function GET(req: Request) {
  const url = new URL(req.url);
  const error = url.searchParams.get("error");

  if (error) {
    return NextResponse.redirect(
      new URL(
        `${process.env.CLIENT_BASE}/auth/error?message=${encodeURIComponent(error)}`,
      ),
    );
  }

  const cookieValues = Object.fromEntries(
    await Promise.all(
      OAUTH_STATE_COOKIES.map(
        async (name) => [name, await getCookie(name)] as const,
      ),
    ),
  );

  if (OAUTH_STATE_COOKIES.some((name) => !cookieValues[name])) {
    return NextResponse.redirect(
      new URL(
        `${process.env.CLIENT_BASE}/auth/error?message=Failed-to-retrive-cookies`,
      ),
    );
  }

  const paramsState = url.searchParams.get("state");
  const paramsCode = url.searchParams.get("code");

  const res = await signedFetch<{
    user: Record<string, string>;
    sessionCookies: Record<string, string>;
  }>("/auth/google/callback", req, {
    method: "POST",
    body: {
      paramsState,
      paramsCode,
      _ms__i: cookieValues._ms__i,
      o_bh_h: cookieValues.o_bh_h,
    },
    redirectOnAuthError: false,
  });

  if (!res.success) {
    return redirectWithClearedOAuthCookies(
      `${process.env.CLIENT_BASE}/auth/error?message=server-error`,
    );
  }

  const { OG_L, T_ls_ } = res.data?.sessionCookies ?? {};

  if (!OG_L || !T_ls_) {
    return redirectWithClearedOAuthCookies(
      `${process.env.CLIENT_BASE}/auth/error?message=${encodeURIComponent("Failed to retrieve session cookies")}`,
    );
  }

  const userName = encodeURIComponent(res.data?.user?.name ?? "");
  const response = redirectWithClearedOAuthCookies(
    `${process.env.CLIENT_BASE}/auth/success?user=${userName}`,
  );

  for (const [name, value] of Object.entries(res.data?.sessionCookies ?? {})) {
    response.cookies.set(
      name,
      value,
      cookieOptions(SESSION_COOKIE_MAX_AGE_SECONDS),
    );
  }

  return response;
}

import "server-only";
import crypto from "crypto";
import { statusHandler } from "../statusHandler";
import { ApiResponse } from "@/types/apiTypes";
import { getCookie, setCookie } from "../cookies";
import { getClientInfo } from "../../utils/clientInfo";
import { apiUrl } from "./api/apiUrl";

type Opts = {
  method?: string;
  body?: unknown;
  headers?: Record<string, string>;
  redirectOnAuthError?: boolean;
};

const sha256 = (s: string) =>
  crypto.createHash("sha256").update(s).digest("hex");

export async function signedFetch<T>(
  path: string,
  req?: Request,
  opts: Opts = {},
): Promise<ApiResponse<T>> {
  const session = await getCookie("OG_L");
  const csrf = await getCookie("T_ls_");

  // if (!session || !csrf) {
  //   return { success: false, message: "Authentication Required!" };
  // };

  const method = (opts.method ?? "GET").toUpperCase();
  const body = opts.body === undefined ? "" : JSON.stringify(opts.body);
  const ts = Date.now().toString();
  const nonce = crypto.randomBytes(16).toString("hex");
  const { ip, ua } = await getClientInfo(req);

  const canonical = [method, path, ts, nonce, sha256(body)].join("\n");
  const sig = crypto
    .createHmac("sha256", process.env.INTERNAL_HMAC_SECRET!)
    .update(canonical)
    .digest("hex");

  let res: Response;
  try {
    res = await fetch(apiUrl(path), {
      method,
      headers: {
        "Content-Type": "application/json",
        "x-ts": ts,
        "x-nonce": nonce,
        "x-sig": sig,
        "x-client-ua": ua,
        "x-client-ip": ip,
        ...(session ? { "x-session-token": session } : {}),
        ...(csrf ? { "x-csrf-token": csrf } : {}),
        ...opts.headers,
      },
      body: body || undefined,
      cache: "no-store",
    });
  } catch {
    return {
      success: false,
      message: "Service temporarily unavailable",
    };
  }

  const rotatedSession = res.headers.get("x-r-session-token");
  const rotatedCsrf = res.headers.get("x-r-csrf-token");

  if (rotatedSession) await setCookie("OG_L", rotatedSession);
  if (rotatedCsrf) await setCookie("T_ls_", rotatedCsrf);

  return statusHandler<T>(res, {
    redirectOnAuthError: opts.redirectOnAuthError,
  });
}

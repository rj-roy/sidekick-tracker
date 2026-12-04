import type { Request, Response } from "express";
import { timingSafeEqual } from "crypto";
import { ObjectId } from "mongodb";
import { ApiResponse } from "../../utils/http/ApiRsponse.js";
import { ApiError } from "../../utils/error/ApiError.js";
import { AuthService } from "./auth.service.js";
import { validateLoginCallback } from "./auth.validation.js";
import { env } from "../../config/env.js";
import { SessionService } from "../session/session.service.js";
import { csrfTokenFor } from "../../middleware/csrf.middleware.js";
import { clearCookieOptions } from "../../utils/http/cookies.js";
import { generatePkcePair, generateNonce } from "../../utils/auth/pkce.js";
import { logSecurityEvent } from "../../utils/security/security-log.js";
import { AuthFailureGuard } from "../../utils/auth/auth-failure-guard.js";
import { decrypt, encrypt } from "../../utils/security/crypto.js";
import { validateIp, validateUa } from "../../utils/user/verifyUserInfo.js";
import { GoogleAccountRepository } from "../google-accounts/google-account.repository.js";
import { UserRepository } from "../user/user.repository.js";

export const AuthController = {
    googleAuthRedirect(_req: Request, res: Response) {
        const initialState = crypto.randomUUID();
        const { codeVerifier, codeChallenge } = generatePkcePair();
        const nonce = generateNonce();
        const paramsState = encrypt(initialState, true);
        const cookieState = encrypt(initialState);

        const url = AuthService.getGoogleAuthUrl({ state: paramsState, codeChallenge, nonce });
        const verifierState = encrypt(JSON.stringify({ v: codeVerifier, n: nonce }));

        ApiResponse.success(res, "Authentication URL", {
            url, states: {
                _ms__i: cookieState,
                o_bh_h: verifierState,
            },
        });
    },

    async handleGoogleCallback(req: Request, res: Response) {
        const { clientIp } = validateIp(req.get("x-client-ip") || req.ip);
        const { userAgent } = validateUa(req.get('x-client-ua') || req.get("user-agent"));

        if (AuthFailureGuard.isLockedOut(clientIp)) {
            throw new ApiError(429, "Too many failed sign-in attempts", "AUTH_LOCKED_OUT");
        };

        try {
            const { code, state, cookieState, verifierCookieState } = validateLoginCallback(req.body);
            const savedState = decrypt(cookieState as string);

            const stateMatches =
                typeof savedState === "string"
                && state.length === savedState.length
                && timingSafeEqual(Buffer.from(savedState), Buffer.from(state));

            if (!stateMatches) {
                logSecurityEvent("OAUTH_STATE_MISMATCH");
                throw new ApiError(400, "OAuth authentication failed", "OAUTH_ERROR");
            };

            let verifier = "";
            let nonce = "";

            try {
                const pkceRaw = decrypt(verifierCookieState as string);
                if (typeof pkceRaw === "string" && pkceRaw) {
                    const parsed = JSON.parse(pkceRaw) as { v?: string; n?: string };
                    verifier = typeof parsed.v === "string" ? parsed.v : "";
                    nonce = typeof parsed.n === "string" ? parsed.n : "";
                };

            } catch {
                // malformed verifier cookie — proceed; token verification still runs
            }

            if (!verifier || !nonce) {
                logSecurityEvent("OAUTH_LOGIN_FAILURE", {
                    reason: nonce ? "missing-verifier" : "missing-nonce",
                });
                throw new ApiError(400, "OAuth authentication failed", "OAUTH_ERROR");
            }

            const callbackCred = async (): Promise<Awaited<ReturnType<typeof AuthService.getCallbackCred>>> => {
                try {
                    return await AuthService.getCallbackCred(code, verifier, nonce);
                } catch (err: unknown) {
                    logSecurityEvent("OAUTH_LOGIN_FAILURE", { message: err instanceof Error ? err.message : "unknown" });
                    throw err;
                }
            };

            const { user, tokens } = await callbackCred();

            if (tokens?.access_token) {
                const normalizedEmail = user.email.toLowerCase().trim();

                await GoogleAccountRepository.upsertTokens(user._id, normalizedEmail, {
                    accessToken: tokens.access_token,
                    refreshToken: tokens.refresh_token,
                    tokenType: tokens.token_type,
                    expiresIn: tokens.expires_in,
                    scope: tokens.scope,
                });

                logSecurityEvent("GOOGLE_ACCOUNT_CONNECTED", {
                    userId: user._id.toHexString(),
                });
            }

            const data: {
                user: { id: string; email: string; name: string; picture?: string };
                sessionCookies?: { OG_L: string, T_ls_: string, };
            } = {
                user: {
                    id: user._id.toHexString(),
                    email: user.email,
                    name: user.name,
                    picture: user.picture,
                },
            };

            if (tokens) {

                const { token, sessionId } = await SessionService.createSession(user._id, userAgent, clientIp);

                if (token && sessionId) {
                    const previousSessionToken = req.get("x-session-token");
                    if (
                        typeof previousSessionToken === "string"
                        && previousSessionToken.length >= 43
                        && previousSessionToken !== token
                    ) {
                        await SessionService.revokeSession(previousSessionToken, "re-authenticated");
                    }

                    logSecurityEvent("OAUTH_LOGIN_SUCCESS", { userId: user._id.toHexString(), sessionId });
                    data.sessionCookies = {
                        OG_L: token,
                        T_ls_: csrfTokenFor(sessionId),
                    };
                };
            };

            return ApiResponse.success(res, "Login Succeed", data);
        } catch (err) {
            if (err instanceof ApiError && err.code) {
                AuthFailureGuard.recordFailure(clientIp, err.code);
            };

            throw err;
        }
    },

    async getSession(req: Request, res: Response) {
        if (!req.userId) {
            throw new ApiError(401, "Authentication required");
        };

        const user = await UserRepository.findById(req.userId);
        if (!user) {
            throw new ApiError(404, "User not found");
        };

        return ApiResponse.success(res, "Success", {
            user: {
                id: user._id,
                email: user.email,
                name: user.name,
                picture: user.picture,
            },
        });
    },

    async revokeSession(req: Request, res: Response) {
        if (!req.userId) {
            throw new ApiError(401, "Authentication required");
        }

        const sessionId = req.params.sessionId;

        if (typeof sessionId !== "string" || !ObjectId.isValid(sessionId)) {
            throw new ApiError(400, "Invalid session id");
        }

        if (sessionId === req.sessionId) {
            throw new ApiError(400, "Cannot revoke the current session from this endpoint; use logout instead");
        }

        //reviewed
        const revoked = await SessionService.revokeSessionById(
            req.userId,
            new ObjectId(sessionId),
            "revoked-by-user"
        );

        if (!revoked) {
            throw new ApiError(404, "Session not found");
        }

        return ApiResponse.success(res, "Session revoked");
    },

    async logoutAll(req: Request, res: Response) {
        if (!req.userId) {
            throw new ApiError(401, "Authentication required");
        };

        await SessionService.revokeAllForUser(req.userId, "logout-all");

        res.clearCookie(env.cookies.raw, clearCookieOptions());

        return ApiResponse.success(res, "All sessions cleared");
    },

    async logout(req: Request, res: Response) {
        if (req.sessionToken) {
            await SessionService.revokeSession(req.sessionToken, "logout");
        }

        res.clearCookie(env.cookies.raw, clearCookieOptions());

        return ApiResponse.success(res, "Logged out");
    },

    // async sessionList(req: Request, res: Response) {
    //     if (!req.userId) {
    //         throw new ApiError(401, "Authentication required");
    //     }

    //     const sessions = await SessionService.sessionList(req.userId);

    //     const activeSessions = sessions.filter((s) => !s.rotatedToHash);

    //     const data = activeSessions.map((s) => ({
    //         id: s._id.toHexString(),
    //         userAgent: s.userAgent,
    //         ipAddress: s.ipAddress,
    //         createdAt: s.createdAt.toISOString(),
    //         lastSeenAt: s.lastSeenAt.toISOString(),
    //         expiresAt: s.expiresAt.toISOString(),
    //         isCurrent: req.sessionId === s._id.toHexString(),
    //         isExpired: s.expiresAt.getTime() <= Date.now(),
    //         isRevoked: !!s.revokedAt,
    //     }));

    //     return ApiResponse.success(res, "Success", { sessions: data });
    // },

    //reviewed, status: ok
};
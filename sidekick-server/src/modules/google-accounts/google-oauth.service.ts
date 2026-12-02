import { ApiError } from "../../utils/error/ApiError.js";
import { env } from "../../config/env.js";
import { decrypt } from "../../utils/security/crypto.js";
import { GoogleAccountRepository } from "./google-account.repository.js";
import { GoogleTokenResponse, StoredGoogleTokens } from "../auth/auth.types.js";
import { logSecurityEvent } from "../../utils/security/security-log.js";
import { Request } from "express";

const thresholdMs = env.google.tokenRefreshThresholdSeconds * 1000;

const refreshAccessToken = async (refreshToken: string): Promise<GoogleTokenResponse> => {
    let response: globalThis.Response;

    try {
        response = await fetch(env.google.tokenUrl, {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
            },
            body: new URLSearchParams({
                client_id: env.google.clientId,
                client_secret: env.google.clientSecret,
                refresh_token: refreshToken,
                grant_type: "refresh_token",
            }),
        });
    } catch (err) {
        logSecurityEvent("TOKEN_REFRESH_FAILURE", {
            message: err instanceof Error ? err.message : "network-error",
        });
        throw new ApiError(502, "Google upstream error");
    };

    if (response.status === 400 || response.status === 401) {
        logSecurityEvent("TOKEN_REFRESH_FAILURE", { status: response.status });
        throw new ApiError(401, "Google authorization required");
    };

    if (!response.ok) {
        logSecurityEvent("TOKEN_REFRESH_FAILURE", { status: response.status });
        throw new ApiError(502, "Google upstream error");
    };

    const data: unknown = await response.json();

    if (
        !data ||
        typeof data !== "object" ||
        typeof (data as GoogleTokenResponse).access_token !==
        "string"
    ) {
        logSecurityEvent("TOKEN_REFRESH_FAILURE", { reason: "malformed-response" });
        throw new ApiError(502, "Malformed response from Google");
    };

    return data as GoogleTokenResponse;
};

export const GoogleOAuthService = {
    async validateGoogleAC(req: Request) {
        const userId = req.userId;

        if (!userId) {
            throw new ApiError(401, "Authentication required");
        };

        const userAccount = await GoogleAccountRepository.findByUserId(userId);
        if (!userAccount) {
            throw new ApiError(404, "Google account not connected");
        };

        if (userAccount.expiresAt && userAccount.expiresAt.getTime() > Date.now() + thresholdMs) {
            return;
        };

        const decryptedTokens = JSON.parse(decrypt(userAccount.encryptedTokens)) as StoredGoogleTokens;

        if (typeof decryptedTokens.accessToken !== "string") {
            throw new ApiError(401, "Missing access token");
        };

        if (typeof decryptedTokens.refreshToken !== "string") {
            throw new ApiError(401, "Google authorization required");
        };

        const tokens = await refreshAccessToken(decryptedTokens.refreshToken);

        const updated = await GoogleAccountRepository.updateTokens(
            userId,
            {
                accessToken: tokens.access_token,
                refreshToken: tokens.refresh_token,
                tokenType: tokens.token_type,
                expiresIn: tokens.expires_in,
            },
        );

        if (!updated) {
            throw new ApiError(500, "Falied to authenticate google Account! Internal Server Error!");
        };

        return;
    },

    async revokeAccount(userId: NonNullable<Request["userId"]>): Promise<void> {
        const userAccount = await GoogleAccountRepository.findByUserId(userId);

        if (userAccount?.encryptedTokens) {
            let stored: StoredGoogleTokens | undefined;
            try {
                stored = JSON.parse(decrypt(userAccount.encryptedTokens)) as StoredGoogleTokens;
            } catch {
                stored = undefined;
            }

            const token = stored?.refreshToken ?? stored?.accessToken;

            if (token) {
                try {
                    await fetch(env.google.revokeUrl, {
                        method: "POST",
                        headers: { "Content-Type": "application/x-www-form-urlencoded" },
                        body: new URLSearchParams({ token }),
                    });
                } catch {
                    logSecurityEvent("GOOGLE_REVOKE_FAILED", { userId: userId.toHexString() });
                }
            }
        }

        await GoogleAccountRepository.deleteByUserId(userId);
        logSecurityEvent("GOOGLE_ACCOUNT_DISCONNECTED", { userId: userId.toHexString() });
    },

    //unused
    // async getValidAccessToken(userId: ObjectId): Promise<string> {
    //     const userAccount = await GoogleAccountRepository.findByUserId(userId);

    //     if (!userAccount) {
    //         throw new ApiError(404, "Google account not connected");
    //     };

    //     const decryptedTokens = JSON.parse(decrypt(userAccount.encryptedTokens)) as StoredGoogleTokens;

    //     if (typeof decryptedTokens.accessToken !== "string") {
    //         throw new ApiError(401, "Missing access token");
    //     };

    //     return decryptedTokens.accessToken;

    // },
};
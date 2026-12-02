import type { Request, Response } from "express";
import { ApiResponse } from "../../utils/http/ApiRsponse.js";
import { ApiError } from "../../utils/error/ApiError.js";
import { UserRepository } from "./user.repository.js";
import { validatePreferencesUpdate, validateProfileUpdate } from "./user.validation.js";
import {
    DEFAULT_NOTIFICATION_PREFERENCES,
    DEFAULT_TRACKING_PREFERENCES,
} from "./user.types.js";
import type {
    ConnectedAccount,
    NotificationPreferences,
    TrackingPreferences,
    UserSettingsData,
} from "./user.types.js";
import { GoogleAccountRepository } from "../google-accounts/google-account.repository.js";
import { GoogleOAuthService } from "../google-accounts/google-oauth.service.js";
import { env } from "../../config/env.js";
import { clearCookieOptions } from "../../utils/http/cookies.js";

const asRecord = (value: unknown): Record<string, unknown> =>
    value && typeof value === "object" && !Array.isArray(value)
        ? value as Record<string, unknown>
        : {};

const readSettings = async (userId: NonNullable<Request["userId"]>): Promise<UserSettingsData | null> => {
    const user = await UserRepository.findById(userId);
    if (!user) return null;

    const doc = asRecord(user);
    const googleAccount = await GoogleAccountRepository.findByUserId(userId);

    const connectedAccounts: ConnectedAccount[] = [
        {
            provider: "google",
            connected: Boolean(googleAccount),
            ...(googleAccount?.email ? { email: googleAccount.email } : {}),
            ...(Array.isArray(googleAccount?.scopes)
                ? { scopes: googleAccount.scopes.filter((scope): scope is string => typeof scope === "string") }
                : {}),
            ...(googleAccount?.updatedAt instanceof Date
                ? { updatedAt: googleAccount.updatedAt.toISOString() }
                : {}),
        },
        { provider: "outlook", connected: false },
    ];

    const profile = {
        id: user._id.toHexString(),
        email: user.email,
        name: user.name,
        timezone: typeof doc.timezone === "string" ? doc.timezone : "Asia/Dhaka (GMT+6)",
        language: typeof doc.language === "string" ? doc.language : "English (US)",
        ...(typeof doc.picture === "string" ? { picture: doc.picture } : {}),
        ...(typeof doc.company === "string" ? { company: doc.company } : {}),
        ...(typeof doc.jobTitle === "string" ? { jobTitle: doc.jobTitle } : {}),
    };

    return {
        profile,
        trackingPreferences: {
            ...DEFAULT_TRACKING_PREFERENCES,
            ...asRecord(doc.trackingPreferences),
        } as TrackingPreferences,
        notificationPreferences: {
            ...DEFAULT_NOTIFICATION_PREFERENCES,
            ...asRecord(doc.notificationPreferences),
        } as NotificationPreferences,
        connectedAccounts,
    };
};

export const UserController = {
    async getSettings(req: Request, res: Response) {
        if (!req.userId) throw new ApiError(401, "Authentication required");

        const settings = await readSettings(req.userId);
        if (!settings) throw new ApiError(404, "User not found");

        return ApiResponse.success(res, "Settings fetched", settings);
    },

    async updateProfile(req: Request, res: Response) {
        if (!req.userId) throw new ApiError(401, "Authentication required");

        const update = validateProfileUpdate(req.body);
        await UserRepository.updateProfile(req.userId, update);

        const settings = await readSettings(req.userId);
        if (!settings) throw new ApiError(404, "User not found");

        return ApiResponse.success(res, "Profile updated", settings.profile);
    },

    async updatePreferences(req: Request, res: Response) {
        if (!req.userId) throw new ApiError(401, "Authentication required");

        const update = validatePreferencesUpdate(req.body);
        await UserRepository.updatePreferences(req.userId, update);

        const settings = await readSettings(req.userId);
        if (!settings) throw new ApiError(404, "User not found");

        return ApiResponse.success(res, "Preferences updated", {
            trackingPreferences: settings.trackingPreferences,
            notificationPreferences: settings.notificationPreferences,
        });
    },

    async disconnectAccount(req: Request, res: Response) {
        if (!req.userId) throw new ApiError(401, "Authentication required");

        const provider = req.params.provider;
        if (provider !== "google") {
            throw new ApiError(400, "Only the Google account can be disconnected");
        }

        const account = await GoogleAccountRepository.findByUserId(req.userId);
        if (!account) throw new ApiError(404, "Google account is not connected");

        await GoogleOAuthService.revokeAccount(req.userId);

        const settings = await readSettings(req.userId);
        return ApiResponse.success(res, "Account disconnected", settings?.connectedAccounts ?? []);
    },

    async deleteAccount(req: Request, res: Response) {
        if (!req.userId) throw new ApiError(401, "Authentication required");

        const deleted = await UserRepository.deleteAccount(req.userId);
        if (!deleted) throw new ApiError(404, "User not found");

        res.clearCookie(env.cookies.raw, clearCookieOptions());
        return ApiResponse.success(res, "Account deleted");
    },
};

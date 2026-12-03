import { ApiError } from "../../utils/error/ApiError.js";
import { normalizeEmail } from "../../utils/others/normalize-email.js";
import type {
    NotificationPreferences,
    PreferencesUpdate,
    ProfileUpdate,
    TrackingPreferences,
} from "./user.types.js";

const DATA_IMAGE = /^data:image\/(png|jpeg|gif|webp);base64,[A-Za-z0-9+/]+={0,2}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TRACKING_KEYS = new Set<keyof TrackingPreferences>([
    "openTracking",
    "linkClickTracking",
    "replyDetection",
    "gmailBadge",
    "ignoreOwnOpens",
]);
const NOTIFICATION_KEYS = new Set<keyof NotificationPreferences>([
    "desktop",
    "dailyDigest",
    "weeklyReport",
    "clickAlerts",
]);

const asRecord = (value: unknown, label: string): Record<string, unknown> => {
    if (!value || typeof value !== "object" || Array.isArray(value)) {
        throw new ApiError(400, `${label} must be an object`);
    }

    return value as Record<string, unknown>;
};

const requiredString = (value: unknown, field: string, maxLength: number): string => {
    if (typeof value !== "string") {
        throw new ApiError(400, `${field} must be a string`);
    }

    const trimmed = value.trim();
    if (!trimmed || trimmed.length > maxLength) {
        throw new ApiError(400, `${field} is invalid`);
    }

    return trimmed;
};

const optionalText = (value: unknown, field: string, maxLength: number): string | null => {
    if (value === null || value === undefined || value === "") return null;

    if (typeof value !== "string" || value.trim().length > maxLength) {
        throw new ApiError(400, `${field} is invalid`);
    }

    return value.trim();
};

const validatePicture = (value: unknown): string | null => {
    if (value === null || value === undefined || value === "") return null;
    if (typeof value !== "string") throw new ApiError(400, "picture is invalid");

    if (DATA_IMAGE.test(value)) {
        if (value.length > 2_800_000) throw new ApiError(400, "Image is too large");
        return value;
    }

    if (value.length > 2048) throw new ApiError(400, "picture is invalid");

    try {
        const url = new URL(value);
        if (url.protocol !== "http:" && url.protocol !== "https:") {
            throw new ApiError(400, "picture is invalid");
        }
    } catch (error) {
        if (error instanceof ApiError) throw error;
        throw new ApiError(400, "picture is invalid");
    }

    return value;
};

export const validateProfileUpdate = (value: unknown): ProfileUpdate => {
    const body = asRecord(value, "Profile update");
    const update: ProfileUpdate = {};

    if (body.name !== undefined) update.name = requiredString(body.name, "name", 80);

    if (body.email !== undefined) {
        if (typeof body.email !== "string" || !EMAIL.test(body.email.trim())) {
            throw new ApiError(400, "email is invalid");
        }
        update.email = normalizeEmail(body.email);
    }

    if (body.picture !== undefined) update.picture = validatePicture(body.picture);
    if (body.company !== undefined) update.company = optionalText(body.company, "company", 120);
    if (body.jobTitle !== undefined) update.jobTitle = optionalText(body.jobTitle, "jobTitle", 120);
    if (body.timezone !== undefined) update.timezone = requiredString(body.timezone, "timezone", 100);
    if (body.language !== undefined) update.language = requiredString(body.language, "language", 100);

    if (Object.keys(update).length === 0) {
        throw new ApiError(400, "No profile fields provided");
    }

    return update;
};

export const validatePreferencesUpdate = (value: unknown): PreferencesUpdate => {
    const body = asRecord(value, "Preferences update");
    const update: PreferencesUpdate = {};

    if (body.trackingPreferences !== undefined) {
        const raw = asRecord(body.trackingPreferences, "trackingPreferences");
        update.trackingPreferences = {};

        for (const [key, val] of Object.entries(raw)) {
            if (!TRACKING_KEYS.has(key as keyof TrackingPreferences)) continue;
            if (typeof val !== "boolean") throw new ApiError(400, `${key} must be a boolean`);
            update.trackingPreferences[key as keyof TrackingPreferences] = val;
        }
    }

    if (body.notificationPreferences !== undefined) {
        const raw = asRecord(body.notificationPreferences, "notificationPreferences");
        update.notificationPreferences = {};

        for (const [key, val] of Object.entries(raw)) {
            if (!NOTIFICATION_KEYS.has(key as keyof NotificationPreferences)) continue;
            if (typeof val !== "boolean") throw new ApiError(400, `${key} must be a boolean`);
            update.notificationPreferences[key as keyof NotificationPreferences] = val;
        }
    }

    if (!update.trackingPreferences && !update.notificationPreferences) {
        throw new ApiError(400, "No preferences provided");
    }

    return update;
};

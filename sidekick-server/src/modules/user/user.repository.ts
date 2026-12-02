import { MongoServerError } from "mongodb";
import type { ObjectId } from "mongodb";
import { env } from "../../config/env.js";
import { ApiError } from "../../utils/error/ApiError.js";
import { ensureDB } from "../../database/mongodb.js";
import { normalizeEmail } from "../../utils/others/normalize-email.js";
import type { PreferencesUpdate, ProfileUpdate } from "./user.types.js";

const collection = async () => {
    const db = await ensureDB();
    return db.collection(env.mongodb.collections.users);
};

const upsertByGoogleId = async (userData: { googleId: string; email: string; name: string; picture?: string; emailVerified?: boolean; }) => {
    const now = new Date();

    return await (await collection()).findOneAndUpdate(
        { googleId: userData.googleId },
        {
            $set: {
                name: userData.name,
                picture: userData.picture,
                emailVerified: userData.emailVerified,
                updatedAt: now,
            },
            $setOnInsert: {
                googleId: userData.googleId,
                email: userData.email,
                createdAt: now,
            },
        },
        { upsert: true, returnDocument: "after" }
    );
};

export const UserRepository = {
    async upsert(userData: { googleId: string; email: string; name: string; picture?: string; emailVerified?: boolean; }) {
        const googleId = userData.googleId;
        const email = normalizeEmail(userData.email);
        const normalized = { ...userData, googleId, email };

        try {
            return await upsertByGoogleId(normalized);
        } catch (err) {
            if (err instanceof MongoServerError && err.code === 11000) {
                const users = await collection();

                const existing = await users.findOne({ googleId });

                if (existing) {
                    return existing;
                }

                const byEmail = await users.findOne({ email });

                if (!byEmail) {
                    throw err;
                }

                if (byEmail.googleId === googleId) {
                    return byEmail;
                }

                throw new ApiError(409, "An account using this email already exists with a different oogle account", "ACCOUNT_EMAIL_CONFLICT");
            };

            throw err;
        };
    },

    async findById(id: ObjectId) {
        return await (await collection()).findOne({ _id: id });
    },

    async updateProfile(id: ObjectId, update: ProfileUpdate) {
        const set: Record<string, unknown> = { updatedAt: new Date() };

        for (const [key, value] of Object.entries(update)) {
            if (value !== undefined) set[key] = value;
        }

        try {
            return await (await collection()).findOneAndUpdate(
                { _id: id },
                { $set: set },
                { returnDocument: "after" },
            );
        } catch (err) {
            if (err instanceof MongoServerError && err.code === 11000) {
                throw new ApiError(409, "Email is already in use", "EMAIL_IN_USE");
            }
            throw err;
        }
    },

    async updatePreferences(id: ObjectId, update: PreferencesUpdate) {
        const set: Record<string, unknown> = { updatedAt: new Date() };

        for (const [key, value] of Object.entries(update.trackingPreferences ?? {})) {
            if (value !== undefined) set[`trackingPreferences.${key}`] = value;
        }

        for (const [key, value] of Object.entries(update.notificationPreferences ?? {})) {
            if (value !== undefined) set[`notificationPreferences.${key}`] = value;
        }

        return await (await collection()).findOneAndUpdate(
            { _id: id },
            { $set: set },
            { returnDocument: "after" },
        );
    },

    async deleteAccount(id: ObjectId): Promise<boolean> {
        const db = await ensureDB();

        const result = await db.collection(env.mongodb.collections.users).deleteOne({ _id: id });

        if (result.deletedCount === 0) return false;

        await Promise.all([
            db.collection(env.mongodb.collections.sessions).deleteMany({ userId: id }),
            db.collection(env.mongodb.collections.googleAccounts).deleteMany({ userId: id }),
            db.collection(env.mongodb.collections.trackedEmails).deleteMany({ userId: id }),
            db.collection(env.mongodb.collections.emailOpens).deleteMany({ userId: id }),
        ]);

        return true;
    },
};

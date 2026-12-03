import { Router } from "express";
import { UserController } from "./user.controller.js";
import { asyncHandler } from "../../utils/http/async-handler.js";
import { clientIpKey, createRateLimit, userAwareKey } from "../../middleware/rate-limit.middleware.js";
import { authenticator } from "../../middleware/authenticator.js";
import { requireCsrf } from "../../middleware/csrf.middleware.js";

const router = Router();

const ipShield = () => createRateLimit({ windowMs: 60_000, limit: 300, keyGenerator: clientIpKey });
const userLimit = (windowMs: number, limit: number) =>
    createRateLimit({ windowMs, limit, keyGenerator: userAwareKey });

router.get(
    "/me/settings",
    ipShield(),
    authenticator,
    userLimit(60_000, 60),
    asyncHandler(UserController.getSettings),
);

router.patch(
    "/me/profile",
    ipShield(),
    authenticator,
    requireCsrf,
    userLimit(60_000, 20),
    asyncHandler(UserController.updateProfile),
);

router.patch(
    "/me/preferences",
    ipShield(),
    authenticator,
    requireCsrf,
    userLimit(60_000, 30),
    asyncHandler(UserController.updatePreferences),
);

router.delete(
    "/me/connected-accounts/:provider",
    ipShield(),
    authenticator,
    requireCsrf,
    userLimit(60_000, 10),
    asyncHandler(UserController.disconnectAccount),
);

router.delete(
    "/me",
    ipShield(),
    authenticator,
    requireCsrf,
    userLimit(60_000, 5),
    asyncHandler(UserController.deleteAccount),
);

export default router;

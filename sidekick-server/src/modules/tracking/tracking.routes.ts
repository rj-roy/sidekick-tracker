import { Router } from "express";
import { asyncHandler } from "../../utils/http/async-handler.js";
import { createRateLimit, userAwareKey } from "../../middleware/rate-limit.middleware.js";
import { authenticator } from "../../middleware/authenticator.js";
import { requireCsrf } from "../../middleware/csrf.middleware.js";
import { TrackingController } from "./tracking.controller.js";

const router = Router();

router.get(
    "/get",
    authenticator,
    createRateLimit({ windowMs: 60_000, limit: 60, keyGenerator: userAwareKey }),
    asyncHandler(TrackingController.get)
);

router.delete(
    "/:id",
    authenticator,
    createRateLimit({ windowMs: 60_000, limit: 20, keyGenerator: userAwareKey }),
    requireCsrf,
    asyncHandler(TrackingController.deleteTrackedEmail),
);

// router.post(
//     "/create",
//     createRateLimit({ windowMs: 60_000, limit: 30, keyGenerator: userAwareKey }),
//     authenticator,
//     requireCsrf,
//     asyncHandler(TrackingController.create)
// );
router.post(
    "/sent",
    authenticator,
    createRateLimit({ windowMs: 60_000, limit: 120, keyGenerator: userAwareKey }),
    requireCsrf,
    asyncHandler(TrackingController.markSent)
);
export default router;

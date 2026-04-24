import { Router } from "express";
import { asyncHandler } from "../../common/utils/async-handler.js";
import { requireAuth, requireRole } from "../../common/middleware/auth.js";
import { validateBody } from "../../common/middleware/validate.js";
import {
  adminReviewSchema,
  registerNgoSchema,
  resubmitNgoSchema
} from "./schemas/ngo-verification.schemas.js";
import {
  getNgoVerificationApplicationById,
  getNgoVerificationQueue,
  registerNgo,
  resubmitNgoApplication,
  reviewNgoVerificationApplication
} from "./ngo-verification.controller.js";

export const ngoVerificationRouter = Router();

ngoVerificationRouter.post("/register", validateBody(registerNgoSchema), asyncHandler(registerNgo));
ngoVerificationRouter.post(
  "/:ngoId/resubmit",
  requireAuth,
  requireRole(["NGO_ADMIN"]),
  validateBody(resubmitNgoSchema),
  asyncHandler(resubmitNgoApplication)
);

ngoVerificationRouter.get(
  "/admin/queue",
  requireAuth,
  requireRole(["PLATFORM_ADMIN"]),
  asyncHandler(getNgoVerificationQueue)
);
ngoVerificationRouter.get(
  "/admin/:verificationApplicationId",
  requireAuth,
  requireRole(["PLATFORM_ADMIN"]),
  asyncHandler(getNgoVerificationApplicationById)
);
ngoVerificationRouter.post(
  "/admin/:verificationApplicationId/review",
  requireAuth,
  requireRole(["PLATFORM_ADMIN"]),
  validateBody(adminReviewSchema),
  asyncHandler(reviewNgoVerificationApplication)
);


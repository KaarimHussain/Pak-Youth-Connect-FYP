import { Router } from "express";
import { requireAuth, requireRole } from "../../common/middleware/auth.js";
import { validateBody } from "../../common/middleware/validate.js";
import { asyncHandler } from "../../common/utils/async-handler.js";
import {
  getAnalyticsGeoDistribution,
  getAnalyticsTimeSeries,
  getAdminAnalyticsOverview,
  listAdminNgos,
  listAdminOpportunities,
  approveAdminOpportunity,
  rejectAdminOpportunity,
  getSystemConfig,
  listAdminAuditLogs,
  listAdminUsers,
  listSystemLogs,
  listModerationQueue,
  moderateReport,
  softDeleteAdminUser,
  updateSystemConfig,
  updateAdminUserStatus
} from "./admin.controller.js";
import {
  adminSoftDeleteUserSchema,
  adminUpdateUserStatusSchema,
  moderateReportSchema
} from "./schemas/admin.schemas.js";
import { updateSystemConfigSchema } from "./schemas/admin.schemas.js";

export const adminRouter = Router();

adminRouter.use(requireAuth, requireRole(["PLATFORM_ADMIN"]));

adminRouter.get("/users", asyncHandler(listAdminUsers));
adminRouter.get("/ngos", asyncHandler(listAdminNgos));
adminRouter.get("/opportunities", asyncHandler(listAdminOpportunities));
adminRouter.post("/opportunities/:opportunityId/approve", asyncHandler(approveAdminOpportunity));
adminRouter.post("/opportunities/:opportunityId/reject", asyncHandler(rejectAdminOpportunity));
adminRouter.patch("/users/:userId/status", validateBody(adminUpdateUserStatusSchema), asyncHandler(updateAdminUserStatus));
adminRouter.post("/users/:userId/soft-delete", validateBody(adminSoftDeleteUserSchema), asyncHandler(softDeleteAdminUser));

adminRouter.get("/moderation/reports", asyncHandler(listModerationQueue));
adminRouter.post("/moderation/reports/:reportId/action", validateBody(moderateReportSchema), asyncHandler(moderateReport));

adminRouter.get("/analytics/overview", asyncHandler(getAdminAnalyticsOverview));
adminRouter.get("/analytics/time-series", asyncHandler(getAnalyticsTimeSeries));
adminRouter.get("/analytics/geo-distribution", asyncHandler(getAnalyticsGeoDistribution));

adminRouter.get("/system/config", asyncHandler(getSystemConfig));
adminRouter.patch("/system/config", validateBody(updateSystemConfigSchema), asyncHandler(updateSystemConfig));
adminRouter.get("/system/logs", asyncHandler(listSystemLogs));
adminRouter.get("/logs/audit", asyncHandler(listAdminAuditLogs));

import { Router } from "express";
import { requireAuth, requireRole } from "../../common/middleware/auth.js";
import { validateBody } from "../../common/middleware/validate.js";
import { asyncHandler } from "../../common/utils/async-handler.js";
import {
  closeNgoOpportunity,
  publishNgoOpportunity,
  createNgoOpportunity,
  getNgoAnalytics,
  getNgoDashboardSummary,
  getNgoProfile,
  listNgoApplicants,
  listApplicantsForOpportunity,
  listNgoOpportunities,
  updateApplicantStatus,
  updateNgoOpportunity,
  updateNgoProfile
} from "./ngo-opportunities.controller.js";
import {
  createOpportunitySchema,
  updateApplicationStatusSchema,
  updateNgoProfileSchema,
  updateOpportunitySchema
} from "./schemas/ngo-opportunities.schemas.js";

export const ngoOpportunitiesRouter = Router();

ngoOpportunitiesRouter.use(requireAuth, requireRole(["NGO_ADMIN"]));

ngoOpportunitiesRouter.get("/profile", asyncHandler(getNgoProfile));
ngoOpportunitiesRouter.patch("/profile", validateBody(updateNgoProfileSchema), asyncHandler(updateNgoProfile));
ngoOpportunitiesRouter.get("/opportunities", asyncHandler(listNgoOpportunities));
ngoOpportunitiesRouter.get("/dashboard-summary", asyncHandler(getNgoDashboardSummary));
ngoOpportunitiesRouter.get("/analytics", asyncHandler(getNgoAnalytics));
ngoOpportunitiesRouter.post("/opportunities", validateBody(createOpportunitySchema), asyncHandler(createNgoOpportunity));
ngoOpportunitiesRouter.patch("/opportunities/:opportunityId", validateBody(updateOpportunitySchema), asyncHandler(updateNgoOpportunity));
ngoOpportunitiesRouter.post("/opportunities/:opportunityId/close", asyncHandler(closeNgoOpportunity));
ngoOpportunitiesRouter.post("/opportunities/:opportunityId/publish", asyncHandler(publishNgoOpportunity));

ngoOpportunitiesRouter.get("/opportunities/:opportunityId/applicants", asyncHandler(listApplicantsForOpportunity));
ngoOpportunitiesRouter.get("/applicants", asyncHandler(listNgoApplicants));
ngoOpportunitiesRouter.patch("/applications/:applicationId/status", validateBody(updateApplicationStatusSchema), asyncHandler(updateApplicantStatus));

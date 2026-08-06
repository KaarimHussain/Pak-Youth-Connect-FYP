import { Router } from "express";
import { requireAuth, requireRole } from "../../common/middleware/auth.js";
import { validateBody } from "../../common/middleware/validate.js";
import { asyncHandler } from "../../common/utils/async-handler.js";
import {
  applyToOpportunitySchema,
  removeSavedBatchSchema,
  saveOpportunitySchema
} from "./schemas/student-opportunities.schemas.js";
import {
  applyToOpportunity,
  getOpportunityDetails,
  getRecommendedOpportunities,
  listMyApplications,
  listOpportunities,
  listSavedOpportunities,
  removeSavedOpportunitiesBatch,
  removeSavedOpportunity,
  saveOpportunity
} from "./student-opportunities.controller.js";

export const studentOpportunitiesRouter = Router();

studentOpportunitiesRouter.get("/", asyncHandler(listOpportunities));
studentOpportunitiesRouter.get("/me/saved", requireAuth, requireRole(["STUDENT"]), asyncHandler(listSavedOpportunities));
studentOpportunitiesRouter.post("/me/saved", requireAuth, requireRole(["STUDENT"]), validateBody(saveOpportunitySchema), asyncHandler(saveOpportunity));
studentOpportunitiesRouter.delete("/me/saved/:opportunityId", requireAuth, requireRole(["STUDENT"]), asyncHandler(removeSavedOpportunity));
studentOpportunitiesRouter.post("/me/saved/batch-delete", requireAuth, requireRole(["STUDENT"]), validateBody(removeSavedBatchSchema), asyncHandler(removeSavedOpportunitiesBatch));

studentOpportunitiesRouter.get("/me/recommended", requireAuth, requireRole(["STUDENT"]), asyncHandler(getRecommendedOpportunities));
studentOpportunitiesRouter.post("/me/applications", requireAuth, requireRole(["STUDENT"]), validateBody(applyToOpportunitySchema), asyncHandler(applyToOpportunity));
studentOpportunitiesRouter.get("/me/applications", requireAuth, requireRole(["STUDENT"]), asyncHandler(listMyApplications));
studentOpportunitiesRouter.get("/:opportunityId", asyncHandler(getOpportunityDetails));

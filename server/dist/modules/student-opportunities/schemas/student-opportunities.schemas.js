import { z } from "zod";
export const listOpportunitiesQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(50).default(20),
    type: z.enum(["VOLUNTEER", "INTERNSHIP", "MENTORSHIP", "TRAINING"]).optional(),
    locationType: z.enum(["CITY", "REMOTE"]).optional(),
    city: z.string().trim().min(1).max(120).optional(),
    duration: z.string().trim().min(1).max(120).optional(),
    requiredSkill: z.string().trim().min(1).max(120).optional(),
    sortBy: z.enum(["newest", "deadline", "relevance"]).default("newest"),
    search: z.string().trim().min(1).max(200).optional()
});
export const saveOpportunitySchema = z.object({
    opportunityId: z.string().cuid()
});
export const removeSavedBatchSchema = z.object({
    opportunityIds: z.array(z.string().cuid()).min(1).max(200)
});
export const applyToOpportunitySchema = z.object({
    opportunityId: z.string().cuid(),
    resumeUrl: z.string().url(),
    coverLetter: z.string().max(500).optional()
});

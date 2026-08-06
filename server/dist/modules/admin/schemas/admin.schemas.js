import { z } from "zod";
export const adminUsersQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(100).default(20),
    role: z.enum(["STUDENT", "NGO_ADMIN", "PLATFORM_ADMIN"]).optional(),
    status: z.enum(["ACTIVE", "SUSPENDED", "DELETED"]).optional(),
    joinedFrom: z.string().datetime().optional(),
    joinedTo: z.string().datetime().optional()
});
export const adminUpdateUserStatusSchema = z.object({
    status: z.enum(["ACTIVE", "SUSPENDED"]),
    reason: z.string().trim().min(3).max(500).optional()
});
export const adminSoftDeleteUserSchema = z.object({
    reason: z.string().trim().min(3).max(500)
});
export const moderationQueueQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(100).default(20),
    status: z.enum(["PENDING", "RESOLVED"]).optional()
});
export const moderateReportSchema = z.object({
    action: z.enum(["REMOVE_CONTENT", "WARN_USER", "DISMISS_REPORT"]),
    note: z.string().trim().max(1000).optional()
});
export const analyticsTimeSeriesQuerySchema = z.object({
    days: z.coerce.number().int().min(7).max(365).default(30)
});
export const analyticsGeoQuerySchema = z.object({
    limit: z.coerce.number().int().min(1).max(100).default(20)
});
export const updateSystemConfigSchema = z.object({
    maxApplicationsPerStudent: z.number().int().min(1).max(1000).optional(),
    opportunityPostingLimitPerNgo: z.number().int().min(1).max(5000).optional(),
    verificationDocRequirements: z.record(z.unknown()).optional()
});
export const systemLogsQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(100).default(20),
    level: z.string().trim().min(1).max(20).optional()
});
export const adminNgosQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(100).default(20),
    status: z.enum(["PENDING", "APPROVED", "REJECTED", "RESUBMISSION_REQUIRED"]).optional(),
    search: z.string().trim().min(1).max(200).optional()
});
export const adminOpportunitiesQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(100).default(20),
    status: z.enum(["DRAFT", "PENDING_REVIEW", "ACTIVE", "CLOSED"]).optional(),
    search: z.string().trim().min(1).max(200).optional()
});

import { z } from "zod";
const ngoDocSchema = z.object({
    type: z.enum(["REGISTRATION_CERTIFICATE", "TAX_EXEMPTION_PROOF", "ORGANIZATION_PROFILE"]),
    fileName: z.string().trim().min(1).max(255),
    mimeType: z.string().trim().min(1).max(100),
    fileSizeBytes: z.number().int().positive().max(5 * 1024 * 1024),
    storageKey: z.string().trim().min(1).max(512),
    secureUrl: z.string().url(),
    expiresAt: z.string().datetime().optional()
});
export const registerNgoSchema = z.object({
    organizationName: z.string().trim().min(2).max(180),
    registrationNumber: z.string().trim().min(2).max(80),
    missionStatement: z.string().trim().min(20, "Mission statement must be at least 20 characters").max(2000, "Mission statement must be under 2000 characters"),
    officialWebsite: z.string().trim().url().optional(),
    contactEmail: z.string().trim().email(),
    contactPhone: z.string().trim().min(7).max(30).optional(),
    adminFullName: z.string().trim().min(2).max(120),
    adminEmail: z.string().trim().email(),
    adminPassword: z.string().min(8).max(128),
    adminPasswordConfirmation: z.string().min(8).max(128),
    documents: z.array(ngoDocSchema).min(2),
    acceptedTerms: z.literal(true)
}).superRefine((data, ctx) => {
    if (data.adminPassword !== data.adminPasswordConfirmation) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Password and confirmation do not match",
            path: ["adminPasswordConfirmation"]
        });
    }
    const docTypes = new Set(data.documents.map((doc) => doc.type));
    if (!docTypes.has("REGISTRATION_CERTIFICATE")) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Registration certificate is required",
            path: ["documents"]
        });
    }
    if (!docTypes.has("ORGANIZATION_PROFILE")) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Organization profile document is required",
            path: ["documents"]
        });
    }
});
export const ngoQueueQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(50).default(20),
    status: z.enum(["PENDING", "RESUBMISSION_REQUIRED", "APPROVED", "REJECTED"]).optional()
});
export const adminReviewSchema = z.object({
    decision: z.enum(["APPROVE", "REJECT"]),
    reason: z.string().trim().max(1000).optional(),
    welcomeMessage: z.string().trim().max(1000).optional()
}).superRefine((data, ctx) => {
    if (data.decision === "REJECT" && (!data.reason || data.reason.length < 5)) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Rejection reason is required and must be meaningful",
            path: ["reason"]
        });
    }
});
export const resubmitNgoSchema = z.object({
    missionStatement: z.string().trim().min(20, "Mission statement must be at least 20 characters").max(2000, "Mission statement must be under 2000 characters").optional(),
    officialWebsite: z.string().trim().url().optional(),
    contactEmail: z.string().trim().email().optional(),
    contactPhone: z.string().trim().min(7).max(30).optional(),
    documents: z.array(ngoDocSchema).min(1)
});

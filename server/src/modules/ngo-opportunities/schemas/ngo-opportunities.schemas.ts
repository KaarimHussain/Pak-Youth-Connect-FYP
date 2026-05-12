import { z } from "zod";

const opportunityPayloadBaseSchema = z.object({
  title: z.string().trim().min(5).max(180),
  description: z.string().trim().min(20).max(5000),
  type: z.enum(["VOLUNTEER", "INTERNSHIP", "MENTORSHIP", "TRAINING"]),
  locationType: z.enum(["CITY", "REMOTE"]),
  city: z.string().trim().min(2).max(120).optional(),
  duration: z.string().trim().min(2).max(120),
  commitmentHours: z.number().int().min(1).max(200),
  requiredSkills: z.array(z.string().trim().min(1).max(80)).max(20),
  applicationDeadline: z.string().datetime()
});

const withCityValidation = <T extends z.ZodTypeAny>(schema: T) =>
  schema.superRefine((data: z.infer<T>, ctx) => {
    if (data.locationType === "CITY" && !data.city) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "City is required when location type is CITY",
        path: ["city"]
      });
    }
  });

export const createOpportunitySchema = withCityValidation(
  opportunityPayloadBaseSchema.extend({
    status: z.enum(["DRAFT", "ACTIVE"]).default("DRAFT")
  })
);

export const updateOpportunitySchema = withCityValidation(
  opportunityPayloadBaseSchema.partial().extend({
    status: z.enum(["DRAFT", "PENDING_REVIEW", "ACTIVE", "CLOSED"]).optional()
  })
);

export const listNgoOpportunitiesQuerySchema = z.object({
  status: z.enum(["DRAFT", "PENDING_REVIEW", "ACTIVE", "CLOSED"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20)
});

export const listNgoApplicantsQuerySchema = z.object({
  status: z.enum(["SUBMITTED", "UNDER_REVIEW", "INTERVIEW", "ACCEPTED", "REJECTED", "WITHDRAWN"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().min(1).max(200).optional()
});

export const updateApplicationStatusSchema = z.object({
  status: z.enum(["UNDER_REVIEW", "INTERVIEW", "ACCEPTED", "REJECTED"]),
  message: z.string().trim().max(1000).optional()
});

export const updateNgoProfileSchema = z.object({
  adminFullName: z.string().trim().min(2).max(120).optional(),
  missionStatement: z.string().trim().min(10).max(2000).optional(),
  officialWebsite: z.string().trim().url().max(500).optional().or(z.literal("")),
  contactEmail: z.string().trim().email().max(320).optional(),
  contactPhone: z.string().trim().max(20).optional().nullable()
});

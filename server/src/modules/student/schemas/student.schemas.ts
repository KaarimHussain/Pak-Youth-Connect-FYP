import { z } from "zod";

export const updateStudentProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(120)
});


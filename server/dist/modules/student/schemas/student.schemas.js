import { z } from "zod";
export const updateStudentProfileSchema = z.object({
    fullName: z.string().trim().min(2).max(120),
    dateOfBirth: z.string().optional().nullable(),
    phone: z.string().trim().max(20).optional().nullable(),
    address: z.string().trim().max(300).optional().nullable(),
    city: z.string().trim().max(100).optional().nullable(),
    instituteName: z.string().trim().max(200).optional().nullable(),
    skills: z.array(z.string().trim().max(60)).max(20).optional()
});

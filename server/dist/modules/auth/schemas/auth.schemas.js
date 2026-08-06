import { z } from "zod";
export const registerStudentSchema = z.object({
    fullName: z.string().trim().min(2).max(120),
    email: z.string().trim().email().max(320),
    password: z.string().min(8).max(128),
    passwordConfirmation: z.string().min(8).max(128),
    acceptedTerms: z.literal(true),
    dateOfBirth: z.string().datetime({ offset: true }).optional().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional()),
    phone: z.string().trim().max(20).optional(),
    address: z.string().trim().max(300).optional(),
    city: z.string().trim().max(100).optional(),
    instituteName: z.string().trim().max(200).optional()
}).superRefine((data, ctx) => {
    if (data.password !== data.passwordConfirmation) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Password and confirmation do not match",
            path: ["passwordConfirmation"]
        });
    }
});
export const verifyEmailSchema = z.object({
    email: z.string().trim().email(),
    code: z.string().regex(/^\d{6}$/, "Verification code must be 6 digits")
});
export const resendVerificationCodeSchema = z.object({
    email: z.string().trim().email()
});
export const loginSchema = z.object({
    email: z.string().trim().email(),
    password: z.string().min(8).max(128)
});
export const refreshTokenSchema = z.object({
    refreshToken: z.string().min(20)
});
export const forgotPasswordSchema = z.object({
    email: z.string().trim().email()
});
export const resetPasswordSchema = z.object({
    token: z.string().min(20),
    newPassword: z.string().min(8).max(128),
    confirmNewPassword: z.string().min(8).max(128)
}).superRefine((data, ctx) => {
    if (data.newPassword !== data.confirmNewPassword) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "New password and confirmation do not match",
            path: ["confirmNewPassword"]
        });
    }
});

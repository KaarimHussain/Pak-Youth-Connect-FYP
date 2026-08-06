import "dotenv/config";
import { z } from "zod";
const booleanFromEnv = z.preprocess((value) => {
    if (typeof value === "boolean")
        return value;
    if (typeof value === "string") {
        const normalized = value.trim().toLowerCase();
        if (["true", "1", "yes", "on"].includes(normalized))
            return true;
        if (["false", "0", "no", "off"].includes(normalized))
            return false;
    }
    return value;
}, z.boolean());
const envSchema = z.object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    PORT: z.coerce.number().int().min(1).max(65535).default(4000),
    API_PREFIX: z.string().min(1).default("/api/v1"),
    DATABASE_URL: z.string().url(),
    CORS_ORIGIN: z.string().min(1).default("http://localhost:8080"),
    ACCESS_TOKEN_SECRET: z.string().min(32),
    REFRESH_TOKEN_SECRET: z.string().min(32),
    ACCESS_TOKEN_EXPIRES_IN: z.string().min(2).default("15m"),
    REFRESH_TOKEN_EXPIRES_IN: z.string().min(2).default("7d"),
    PASSWORD_RESET_TOKEN_EXPIRES_IN_HOURS: z.coerce.number().int().min(1).default(24),
    EMAIL_VERIFICATION_CODE_EXPIRES_IN_MINUTES: z.coerce.number().int().min(1).default(15),
    SMTP_HOST: z.string().min(1),
    SMTP_PORT: z.coerce.number().int().min(1).max(65535),
    SMTP_SECURE: booleanFromEnv.default(false),
    SMTP_USER: z.string().min(1),
    SMTP_PASS: z.string().min(1),
    SMTP_FROM: z.string().min(1)
});
const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
    const errors = parsed.error.flatten().fieldErrors;
    throw new Error(`Invalid server environment configuration: ${JSON.stringify(errors)}`);
}
export const env = parsed.data;

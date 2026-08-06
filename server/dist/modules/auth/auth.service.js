import { PasswordResetStatus, VerificationCodePurpose } from "@prisma/client";
import { env } from "../../config/env.js";
import { prisma } from "../../db/prisma.js";
import { AppError, ConflictError, UnauthorizedError, ValidationError } from "../../common/errors/app-error.js";
import { logger } from "../../common/utils/logger.js";
import { sendEmail } from "../../common/utils/mailer.js";
import { generateRandomToken, generateSixDigitCode, hashPassword, hashToken, passwordMeetsPolicy, signAccessToken, signRefreshToken, verifyPassword, verifyRefreshToken } from "./auth.utils.js";
const EMAIL_CODE_MAX_ATTEMPTS = 3;
const ACCOUNT_LOCK_FAILED_ATTEMPTS = 5;
const ACCOUNT_LOCK_MINUTES = 15;
const getAccessPayload = (user) => {
    return {
        sub: user.id,
        email: user.email,
        role: user.role
    };
};
const buildAuthTokens = async (user, userAgent, ipAddress) => {
    const payload = getAccessPayload(user);
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);
    const refreshTokenHash = hashToken(refreshToken);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await prisma.refreshToken.create({
        data: {
            userId: user.id,
            tokenHash: refreshTokenHash,
            expiresAt,
            userAgent,
            ipAddress
        }
    });
    return { accessToken, refreshToken };
};
export class AuthService {
    async registerStudent(input) {
        if (!passwordMeetsPolicy(input.password)) {
            throw new ValidationError("Password must include at least 8 characters, 1 uppercase letter, 1 number, and 1 special character");
        }
        const email = input.email.toLowerCase();
        const existing = await prisma.user.findUnique({ where: { email } });
        if (existing) {
            throw new ConflictError("Email already registered");
        }
        const passwordHash = await hashPassword(input.password);
        const code = generateSixDigitCode();
        const expiresAt = new Date(Date.now() + env.EMAIL_VERIFICATION_CODE_EXPIRES_IN_MINUTES * 60 * 1000);
        await prisma.$transaction(async (tx) => {
            const user = await tx.user.create({
                data: {
                    fullName: input.fullName.trim(),
                    email,
                    passwordHash,
                    role: "STUDENT",
                    ...(input.dateOfBirth ? { dateOfBirth: new Date(input.dateOfBirth) } : {}),
                    ...(input.phone ? { phone: input.phone.trim() } : {}),
                    ...(input.address ? { address: input.address.trim() } : {}),
                    ...(input.city ? { city: input.city.trim() } : {}),
                    ...(input.instituteName ? { instituteName: input.instituteName.trim() } : {})
                }
            });
            await tx.verificationCode.create({
                data: {
                    userId: user.id,
                    code,
                    purpose: VerificationCodePurpose.STUDENT_EMAIL_VERIFICATION,
                    expiresAt
                }
            });
        });
        logger.info({
            email,
            verificationCode: code
        }, "Email verification code generated");
        try {
            await sendEmail({
                to: email,
                subject: "Your verification code - PAK Youth Connect",
                text: `Your verification code is ${code}. It expires in ${env.EMAIL_VERIFICATION_CODE_EXPIRES_IN_MINUTES} minutes.`
            });
        }
        catch (error) {
            logger.error({ err: error, email }, "Failed to send verification email");
            throw new AppError("Unable to send verification email at this time. Please try again.", 503, "EMAIL_SEND_FAILED");
        }
    }
    async verifyStudentEmail(emailInput, code) {
        const email = emailInput.toLowerCase();
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user || user.role !== "STUDENT") {
            throw new UnauthorizedError("Invalid verification request");
        }
        const latestCode = await prisma.verificationCode.findFirst({
            where: {
                userId: user.id,
                purpose: VerificationCodePurpose.STUDENT_EMAIL_VERIFICATION,
                consumedAt: null
            },
            orderBy: { createdAt: "desc" }
        });
        if (!latestCode) {
            throw new UnauthorizedError("Verification code not found. Please request a new code.");
        }
        if (latestCode.expiresAt.getTime() < Date.now()) {
            throw new UnauthorizedError("Verification code expired. Please request a new code.");
        }
        if (latestCode.attempts >= EMAIL_CODE_MAX_ATTEMPTS) {
            throw new UnauthorizedError("Maximum verification attempts reached. Please request a new code.");
        }
        if (latestCode.code !== code) {
            await prisma.verificationCode.update({
                where: { id: latestCode.id },
                data: { attempts: { increment: 1 } }
            });
            throw new UnauthorizedError("Invalid verification code");
        }
        await prisma.$transaction(async (tx) => {
            await tx.verificationCode.update({
                where: { id: latestCode.id },
                data: {
                    consumedAt: new Date()
                }
            });
            await tx.user.update({
                where: { id: user.id },
                data: {
                    emailVerifiedAt: new Date()
                }
            });
        });
    }
    async resendStudentVerificationCode(emailInput) {
        const email = emailInput.toLowerCase();
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user || user.role !== "STUDENT") {
            return;
        }
        if (user.emailVerifiedAt) {
            return;
        }
        const code = generateSixDigitCode();
        const expiresAt = new Date(Date.now() + env.EMAIL_VERIFICATION_CODE_EXPIRES_IN_MINUTES * 60 * 1000);
        await prisma.verificationCode.create({
            data: {
                userId: user.id,
                code,
                purpose: VerificationCodePurpose.STUDENT_EMAIL_VERIFICATION,
                expiresAt
            }
        });
        logger.info({
            email,
            verificationCode: code
        }, "Email verification code re-sent");
        try {
            await sendEmail({
                to: email,
                subject: "Your new verification code - PAK Youth Connect",
                text: `Your new verification code is ${code}. It expires in ${env.EMAIL_VERIFICATION_CODE_EXPIRES_IN_MINUTES} minutes.`
            });
        }
        catch (error) {
            logger.error({ err: error, email }, "Failed to resend verification email");
            throw new AppError("Unable to send verification email at this time. Please try again.", 503, "EMAIL_SEND_FAILED");
        }
    }
    async login(input, userAgent, ipAddress) {
        const email = input.email.toLowerCase();
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
            throw new UnauthorizedError("Invalid email or password");
        }
        if (user.status !== "ACTIVE") {
            throw new UnauthorizedError("Account is not active");
        }
        if (user.lockedUntil && user.lockedUntil.getTime() > Date.now()) {
            throw new UnauthorizedError("Account is temporarily locked. Please try again later.");
        }
        const validPassword = await verifyPassword(input.password, user.passwordHash);
        if (!validPassword) {
            const nextFailedAttempts = user.failedLogins + 1;
            const shouldLock = nextFailedAttempts >= ACCOUNT_LOCK_FAILED_ATTEMPTS;
            await prisma.user.update({
                where: { id: user.id },
                data: {
                    failedLogins: shouldLock ? 0 : nextFailedAttempts,
                    lockedUntil: shouldLock ? new Date(Date.now() + ACCOUNT_LOCK_MINUTES * 60 * 1000) : null
                }
            });
            throw new UnauthorizedError("Invalid email or password");
        }
        if (user.role === "STUDENT" && !user.emailVerifiedAt) {
            throw new UnauthorizedError("Please verify your email before signing in");
        }
        await prisma.user.update({
            where: { id: user.id },
            data: {
                failedLogins: 0,
                lockedUntil: null
            }
        });
        const tokens = await buildAuthTokens(user, userAgent, ipAddress);
        return {
            user: {
                id: user.id,
                email: user.email,
                fullName: user.fullName,
                role: user.role
            },
            tokens
        };
    }
    async refreshAuthToken(refreshToken, userAgent, ipAddress) {
        let payload;
        try {
            payload = verifyRefreshToken(refreshToken);
        }
        catch {
            throw new UnauthorizedError("Invalid refresh token");
        }
        const incomingHash = hashToken(refreshToken);
        const existingToken = await prisma.refreshToken.findUnique({
            where: { tokenHash: incomingHash }
        });
        if (!existingToken || existingToken.revokedAt || existingToken.expiresAt.getTime() < Date.now()) {
            throw new UnauthorizedError("Refresh token is expired or revoked");
        }
        const user = await prisma.user.findUnique({ where: { id: payload.sub } });
        if (!user || user.status !== "ACTIVE") {
            throw new UnauthorizedError("User account is not active");
        }
        const nextTokens = await buildAuthTokens(user, userAgent, ipAddress);
        const nextHash = hashToken(nextTokens.refreshToken);
        await prisma.refreshToken.update({
            where: { id: existingToken.id },
            data: {
                revokedAt: new Date(),
                replacedByHash: nextHash
            }
        });
        return nextTokens;
    }
    async logout(refreshToken) {
        const tokenHash = hashToken(refreshToken);
        await prisma.refreshToken.updateMany({
            where: {
                tokenHash,
                revokedAt: null
            },
            data: {
                revokedAt: new Date()
            }
        });
    }
    async forgotPassword(emailInput) {
        const email = emailInput.toLowerCase();
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
            return;
        }
        const rawToken = generateRandomToken();
        const tokenHash = hashToken(rawToken);
        const expiresAt = new Date(Date.now() + env.PASSWORD_RESET_TOKEN_EXPIRES_IN_HOURS * 60 * 60 * 1000);
        await prisma.passwordResetToken.create({
            data: {
                userId: user.id,
                tokenHash,
                expiresAt
            }
        });
        logger.info({
            email,
            resetToken: rawToken
        }, "Password reset token generated");
        try {
            await sendEmail({
                to: email,
                subject: "Password reset - PAK Youth Connect",
                text: `Use this password reset token: ${rawToken}. It expires in ${env.PASSWORD_RESET_TOKEN_EXPIRES_IN_HOURS} hours.`
            });
        }
        catch (error) {
            logger.error({ err: error, email }, "Failed to send password reset email");
            throw new AppError("Unable to send password reset email at this time. Please try again.", 503, "EMAIL_SEND_FAILED");
        }
    }
    async resetPassword(token, newPassword) {
        if (!passwordMeetsPolicy(newPassword)) {
            throw new ValidationError("Password must include at least 8 characters, 1 uppercase letter, 1 number, and 1 special character");
        }
        const tokenHash = hashToken(token);
        const resetToken = await prisma.passwordResetToken.findUnique({
            where: { tokenHash }
        });
        if (!resetToken || resetToken.status !== PasswordResetStatus.ACTIVE) {
            throw new UnauthorizedError("Invalid or expired reset token");
        }
        if (resetToken.expiresAt.getTime() < Date.now()) {
            await prisma.passwordResetToken.update({
                where: { id: resetToken.id },
                data: { status: PasswordResetStatus.EXPIRED }
            });
            throw new UnauthorizedError("Invalid or expired reset token");
        }
        const passwordHash = await hashPassword(newPassword);
        await prisma.$transaction(async (tx) => {
            await tx.user.update({
                where: { id: resetToken.userId },
                data: {
                    passwordHash,
                    failedLogins: 0,
                    lockedUntil: null
                }
            });
            await tx.passwordResetToken.update({
                where: { id: resetToken.id },
                data: {
                    status: PasswordResetStatus.USED,
                    consumedAt: new Date()
                }
            });
            await tx.refreshToken.updateMany({
                where: {
                    userId: resetToken.userId,
                    revokedAt: null
                },
                data: {
                    revokedAt: new Date()
                }
            });
        });
    }
}

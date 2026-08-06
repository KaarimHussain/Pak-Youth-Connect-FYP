import { EmailOutboxStatus, NotificationType } from "@prisma/client";
import { prisma } from "../../db/prisma.js";
import { NotFoundError } from "../../common/errors/app-error.js";
import { logger } from "../../common/utils/logger.js";
export class NotificationsService {
    async createNotification(input) {
        if (input.dedupeKey) {
            const existing = await prisma.notification.findUnique({
                where: { dedupeKey: input.dedupeKey }
            });
            if (existing)
                return existing;
        }
        const notification = await prisma.notification.create({
            data: {
                userId: input.userId,
                type: input.type,
                title: input.title,
                body: input.body,
                dedupeKey: input.dedupeKey,
                metadata: input.metadata
            }
        });
        if (input.email) {
            const user = await prisma.user.findUnique({
                where: { id: input.userId },
                select: { email: true }
            });
            if (user?.email) {
                await prisma.emailOutbox.create({
                    data: {
                        userId: input.userId,
                        toEmail: user.email,
                        subject: input.email.subject,
                        bodyText: input.email.bodyText,
                        status: EmailOutboxStatus.PENDING
                    }
                });
            }
        }
        return notification;
    }
    async listMyNotifications(userId) {
        return prisma.notification.findMany({
            where: { userId },
            orderBy: { createdAt: "desc" }
        });
    }
    async markAsRead(userId, notificationId) {
        const notification = await prisma.notification.findUnique({
            where: { id: notificationId }
        });
        if (!notification || notification.userId !== userId) {
            throw new NotFoundError("Notification not found");
        }
        return prisma.notification.update({
            where: { id: notificationId },
            data: { readAt: new Date() }
        });
    }
    async markAllAsRead(userId) {
        await prisma.notification.updateMany({
            where: { userId, readAt: null },
            data: { readAt: new Date() }
        });
    }
    async getUnreadCount(userId) {
        return prisma.notification.count({
            where: { userId, readAt: null }
        });
    }
    async processEmailOutbox(batchSize = 50) {
        const pending = await prisma.emailOutbox.findMany({
            where: { status: EmailOutboxStatus.PENDING },
            orderBy: { createdAt: "asc" },
            take: batchSize
        });
        for (const email of pending) {
            try {
                // Placeholder provider integration for now. Replace with real SMTP/provider call.
                logger.info({
                    emailOutboxId: email.id,
                    toEmail: email.toEmail,
                    subject: email.subject
                }, "Email dispatched (outbox simulation)");
                await prisma.emailOutbox.update({
                    where: { id: email.id },
                    data: {
                        status: EmailOutboxStatus.SENT,
                        sentAt: new Date(),
                        attempts: { increment: 1 },
                        lastError: null
                    }
                });
            }
            catch (error) {
                await prisma.emailOutbox.update({
                    where: { id: email.id },
                    data: {
                        attempts: { increment: 1 },
                        lastError: error instanceof Error ? error.message : "Unknown email error",
                        status: email.attempts >= 2 ? EmailOutboxStatus.FAILED : EmailOutboxStatus.PENDING
                    }
                });
            }
        }
    }
    async sendSavedOpportunityDeadlineReminders() {
        const now = Date.now();
        const lower = new Date(now + 47 * 60 * 60 * 1000);
        const upper = new Date(now + 49 * 60 * 60 * 1000);
        const candidates = await prisma.savedOpportunity.findMany({
            where: {
                opportunity: {
                    status: "ACTIVE",
                    applicationDeadline: {
                        gte: lower,
                        lte: upper
                    }
                }
            },
            include: {
                opportunity: true,
                user: true
            }
        });
        for (const saved of candidates) {
            const dedupeKey = `deadline-reminder:${saved.userId}:${saved.opportunityId}:${saved.opportunity.applicationDeadline.toISOString()}`;
            await this.createNotification({
                userId: saved.userId,
                type: NotificationType.OPPORTUNITY_REMINDER,
                title: "Opportunity deadline approaching",
                body: `Your saved opportunity "${saved.opportunity.title}" closes in about 48 hours.`,
                dedupeKey,
                metadata: {
                    opportunityId: saved.opportunityId
                },
                email: {
                    subject: "Reminder: Opportunity deadline in 48 hours",
                    bodyText: `Your saved opportunity "${saved.opportunity.title}" is closing soon. Please apply before the deadline.`
                }
            });
        }
    }
}
export const notificationsService = new NotificationsService();

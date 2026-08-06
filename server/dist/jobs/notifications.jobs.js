import { logger } from "../common/utils/logger.js";
import { prisma } from "../db/prisma.js";
import { notificationsService } from "../modules/notifications/notifications.service.js";
let emailTimer = null;
let reminderTimer = null;
export const startNotificationJobs = () => {
    if (!emailTimer) {
        emailTimer = setInterval(() => {
            void notificationsService.processEmailOutbox().catch((error) => {
                logger.error({ err: error }, "Failed processing email outbox");
                void prisma.systemLog.create({
                    data: {
                        level: "ERROR",
                        message: "Failed processing email outbox job",
                        context: { error: error instanceof Error ? error.message : "Unknown error" }
                    }
                });
            });
        }, 60 * 1000);
    }
    if (!reminderTimer) {
        reminderTimer = setInterval(() => {
            void notificationsService.sendSavedOpportunityDeadlineReminders().catch((error) => {
                logger.error({ err: error }, "Failed sending saved opportunity reminders");
                void prisma.systemLog.create({
                    data: {
                        level: "ERROR",
                        message: "Failed sending saved opportunity reminder job",
                        context: { error: error instanceof Error ? error.message : "Unknown error" }
                    }
                });
            });
        }, 60 * 60 * 1000);
    }
};
export const stopNotificationJobs = () => {
    if (emailTimer) {
        clearInterval(emailTimer);
        emailTimer = null;
    }
    if (reminderTimer) {
        clearInterval(reminderTimer);
        reminderTimer = null;
    }
};

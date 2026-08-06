import { app } from "./app.js";
import { env } from "./config/env.js";
import { connectDatabase, disconnectDatabase } from "./db/prisma.js";
import { logger } from "./common/utils/logger.js";
import { startNotificationJobs, stopNotificationJobs } from "./jobs/notifications.jobs.js";
import { verifyMailerConnection } from "./common/utils/mailer.js";
const startServer = async () => {
    await connectDatabase();
    await verifyMailerConnection();
    const server = app.listen(env.PORT, () => {
        logger.info({ port: env.PORT }, `Server listening on port ${env.PORT}`);
    });
    startNotificationJobs();
    const shutdown = async (signal) => {
        logger.info({ signal }, "Graceful shutdown initiated");
        stopNotificationJobs();
        server.close(async () => {
            await disconnectDatabase();
            process.exit(0);
        });
    };
    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
};
startServer().catch(async (error) => {
    logger.error({ err: error }, "Failed to start server");
    await disconnectDatabase();
    process.exit(1);
});

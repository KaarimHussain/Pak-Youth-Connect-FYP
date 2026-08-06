import { PrismaClient } from "@prisma/client";
import { logger } from "../common/utils/logger.js";
export const prisma = new PrismaClient({
    log: ["error", "warn"]
});
export const connectDatabase = async () => {
    await prisma.$connect();
    logger.info("Database connected");
};
export const disconnectDatabase = async () => {
    await prisma.$disconnect();
    logger.info("Database disconnected");
};

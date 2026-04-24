import { PrismaClient } from "@prisma/client";
import { logger } from "../common/utils/logger.js";

export const prisma = new PrismaClient({
  log: ["error", "warn"]
});

export const connectDatabase = async (): Promise<void> => {
  await prisma.$connect();
  logger.info("Database connected");
};

export const disconnectDatabase = async (): Promise<void> => {
  await prisma.$disconnect();
  logger.info("Database disconnected");
};

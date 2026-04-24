import nodemailer from "nodemailer";
import { env } from "../../config/env.js";
import { logger } from "./logger.js";

const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: env.SMTP_PORT,
  secure: env.SMTP_SECURE,
  auth: {
    user: env.SMTP_USER,
    pass: env.SMTP_PASS
  }
});

export const sendEmail = async (input: { to: string; subject: string; text: string; html?: string }): Promise<void> => {
  await transporter.sendMail({
    from: env.SMTP_FROM,
    to: input.to,
    subject: input.subject,
    text: input.text,
    html: input.html
  });
};

export const verifyMailerConnection = async (): Promise<void> => {
  try {
    await transporter.verify();
    logger.info("SMTP transporter verified");
  } catch (error) {
    logger.error({ err: error }, "SMTP transporter verification failed");
    throw error;
  }
};


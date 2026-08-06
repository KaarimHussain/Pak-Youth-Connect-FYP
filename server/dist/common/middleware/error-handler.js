import { ZodError } from "zod";
import { AppError } from "../errors/app-error.js";
import { logger } from "../utils/logger.js";
import { prisma } from "../../db/prisma.js";
export const errorHandler = (error, req, res, _next) => {
    const requestId = res.locals.requestId ?? req.headers["x-request-id"]?.toString();
    if (error instanceof ZodError) {
        const payload = {
            success: false,
            error: {
                code: "VALIDATION_ERROR",
                message: "Request validation failed",
                details: error.flatten(),
                requestId
            }
        };
        res.status(400).json(payload);
        return;
    }
    if (error instanceof AppError) {
        const payload = {
            success: false,
            error: {
                code: error.code,
                message: error.message,
                details: error.details,
                requestId
            }
        };
        res.status(error.statusCode).json(payload);
        return;
    }
    logger.error({ err: error, requestId }, "Unhandled error");
    void prisma.systemLog
        .create({
        data: {
            level: "ERROR",
            message: "Unhandled application error",
            context: {
                requestId,
                path: req.originalUrl,
                method: req.method
            }
        }
    })
        .catch(() => undefined);
    const payload = {
        success: false,
        error: {
            code: "INTERNAL_SERVER_ERROR",
            message: "Something went wrong. Please try again later.",
            requestId
        }
    };
    res.status(500).json(payload);
};

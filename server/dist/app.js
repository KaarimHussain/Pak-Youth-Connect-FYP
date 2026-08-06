import compression from "compression";
import cors from "cors";
import express from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import crypto from "node:crypto";
import { env } from "./config/env.js";
import { logger } from "./common/utils/logger.js";
import { healthRouter } from "./routes/health.routes.js";
import { errorHandler } from "./common/middleware/error-handler.js";
import { notFoundHandler } from "./common/middleware/not-found.js";
import { authRouter } from "./modules/auth/auth.routes.js";
import { adminRouter } from "./modules/admin/admin.routes.js";
import { ngoVerificationRouter } from "./modules/ngo-verification/ngo-verification.routes.js";
import { ngoOpportunitiesRouter } from "./modules/ngo-opportunities/ngo-opportunities.routes.js";
import { notificationsRouter } from "./modules/notifications/notifications.routes.js";
import { studentRouter } from "./modules/student/student.routes.js";
import { studentOpportunitiesRouter } from "./modules/student-opportunities/student-opportunities.routes.js";
export const app = express();
app.set("trust proxy", 1);
app.use((req, res, next) => {
    const requestId = req.headers["x-request-id"]?.toString() ?? crypto.randomUUID();
    const startedAt = Date.now();
    res.setHeader("x-request-id", requestId);
    res.locals.requestId = requestId;
    res.on("finish", () => {
        logger.info({
            requestId,
            method: req.method,
            url: req.originalUrl,
            statusCode: res.statusCode,
            durationMs: Date.now() - startedAt
        }, "Incoming request completed");
    });
    next();
});
app.use(helmet());
const allowedOrigins = env.CORS_ORIGIN.split(",").map((o) => o.trim());
app.use(cors({
    origin: (origin, callback) => {
        // allow requests with no origin (mobile apps, curl, Postman)
        if (!origin)
            return callback(null, true);
        if (allowedOrigins.includes(origin))
            return callback(null, true);
        callback(new Error(`CORS: origin ${origin} not allowed`));
    },
    credentials: true
}));
app.use(compression());
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(rateLimit({
    windowMs: 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        error: {
            code: "RATE_LIMIT_EXCEEDED",
            message: "Too many requests. Please retry shortly."
        }
    }
}));
app.use(env.API_PREFIX, healthRouter);
app.use(`${env.API_PREFIX}/auth`, authRouter);
app.use(`${env.API_PREFIX}/admin`, adminRouter);
app.use(`${env.API_PREFIX}/ngo-verification`, ngoVerificationRouter);
app.use(`${env.API_PREFIX}/opportunities`, studentOpportunitiesRouter);
app.use(`${env.API_PREFIX}/student`, studentRouter);
app.use(`${env.API_PREFIX}/ngo`, ngoOpportunitiesRouter);
app.use(`${env.API_PREFIX}/notifications`, notificationsRouter);
app.use(notFoundHandler);
app.use(errorHandler);

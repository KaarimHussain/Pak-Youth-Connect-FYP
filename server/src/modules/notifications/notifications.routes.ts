import { Router } from "express";
import { requireAuth } from "../../common/middleware/auth.js";
import { validateBody } from "../../common/middleware/validate.js";
import { asyncHandler } from "../../common/utils/async-handler.js";
import {
  listMyNotifications,
  markAllNotificationsRead,
  markNotificationRead
} from "./notifications.controller.js";
import { markNotificationReadSchema } from "./schemas/notifications.schemas.js";

export const notificationsRouter = Router();

notificationsRouter.use(requireAuth);
notificationsRouter.get("/me", asyncHandler(listMyNotifications));
notificationsRouter.post("/me/mark-read", validateBody(markNotificationReadSchema), asyncHandler(markNotificationRead));
notificationsRouter.post("/me/mark-read-all", asyncHandler(markAllNotificationsRead));


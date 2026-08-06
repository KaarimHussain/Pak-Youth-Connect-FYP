import { UnauthorizedError } from "../../common/errors/app-error.js";
import { notificationsService } from "./notifications.service.js";
const getUserId = (req) => {
    const userId = req.user?.id;
    if (!userId)
        throw new UnauthorizedError("Authentication is required");
    return userId;
};
export const listMyNotifications = async (req, res) => {
    const userId = getUserId(req);
    const [items, unreadCount] = await Promise.all([
        notificationsService.listMyNotifications(userId),
        notificationsService.getUnreadCount(userId)
    ]);
    res.status(200).json({
        success: true,
        data: { items, unreadCount }
    });
};
export const markNotificationRead = async (req, res) => {
    const data = await notificationsService.markAsRead(getUserId(req), req.body.notificationId);
    res.status(200).json({ success: true, message: "Notification marked as read", data });
};
export const markAllNotificationsRead = async (req, res) => {
    await notificationsService.markAllAsRead(getUserId(req));
    res.status(200).json({ success: true, message: "All notifications marked as read", data: null });
};

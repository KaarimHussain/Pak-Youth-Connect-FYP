import { UnauthorizedError } from "../../common/errors/app-error.js";
import { AdminService } from "./admin.service.js";
import { adminNgosQuerySchema, adminOpportunitiesQuerySchema, adminUsersQuerySchema, analyticsGeoQuerySchema, analyticsTimeSeriesQuerySchema, moderationQueueQuerySchema, systemLogsQuerySchema } from "./schemas/admin.schemas.js";
const service = new AdminService();
const getAdminUserId = (req) => {
    const id = req.user?.id;
    if (!id)
        throw new UnauthorizedError("Authentication is required");
    return id;
};
export const listAdminUsers = async (req, res) => {
    const query = adminUsersQuerySchema.parse(req.query);
    const data = await service.listUsers(query);
    res.status(200).json({ success: true, data });
};
export const listAdminNgos = async (req, res) => {
    const query = adminNgosQuerySchema.parse(req.query);
    const data = await service.listNgos(query);
    res.status(200).json({ success: true, data });
};
export const listAdminOpportunities = async (req, res) => {
    const query = adminOpportunitiesQuerySchema.parse(req.query);
    const data = await service.listOpportunities(query);
    res.status(200).json({ success: true, data });
};
export const approveAdminOpportunity = async (req, res) => {
    const data = await service.approveOpportunity(getAdminUserId(req), req.params.opportunityId);
    res.status(200).json({ success: true, message: "Opportunity approved and is now live", data });
};
export const rejectAdminOpportunity = async (req, res) => {
    const data = await service.rejectOpportunity(getAdminUserId(req), req.params.opportunityId, req.body.reason);
    res.status(200).json({ success: true, message: "Opportunity rejected and returned to draft", data });
};
export const updateAdminUserStatus = async (req, res) => {
    const data = await service.updateUserStatus(getAdminUserId(req), req.params.userId, req.body.status, req.body.reason);
    res.status(200).json({ success: true, message: "User status updated", data });
};
export const softDeleteAdminUser = async (req, res) => {
    const data = await service.softDeleteUser(getAdminUserId(req), req.params.userId, req.body.reason);
    res.status(200).json({ success: true, message: "User soft deleted (90-day retention)", data });
};
export const listModerationQueue = async (req, res) => {
    const query = moderationQueueQuerySchema.parse(req.query);
    const data = await service.listModerationQueue(query);
    res.status(200).json({ success: true, data });
};
export const moderateReport = async (req, res) => {
    const data = await service.moderateReport(getAdminUserId(req), req.params.reportId, req.body.action, req.body.note);
    res.status(200).json({ success: true, message: "Moderation action applied", data });
};
export const getAdminAnalyticsOverview = async (_req, res) => {
    const data = await service.getAnalyticsOverview();
    res.status(200).json({ success: true, data });
};
export const listAdminAuditLogs = async (req, res) => {
    const page = Number(req.query.page ?? 1);
    const pageSize = Number(req.query.pageSize ?? 20);
    const data = await service.listAuditLogs({ page: Number.isNaN(page) ? 1 : page, pageSize: Number.isNaN(pageSize) ? 20 : pageSize });
    res.status(200).json({ success: true, data });
};
export const getAnalyticsTimeSeries = async (req, res) => {
    const query = analyticsTimeSeriesQuerySchema.parse(req.query);
    const data = await service.getAnalyticsTimeSeries(query.days);
    res.status(200).json({ success: true, data });
};
export const getAnalyticsGeoDistribution = async (req, res) => {
    const query = analyticsGeoQuerySchema.parse(req.query);
    const data = await service.getGeoDistribution(query.limit);
    res.status(200).json({ success: true, data });
};
export const getSystemConfig = async (_req, res) => {
    const data = await service.getSystemConfig();
    res.status(200).json({ success: true, data });
};
export const updateSystemConfig = async (req, res) => {
    const data = await service.updateSystemConfig(getAdminUserId(req), req.body);
    res.status(200).json({ success: true, message: "System configuration updated", data });
};
export const listSystemLogs = async (req, res) => {
    const query = systemLogsQuerySchema.parse(req.query);
    const data = await service.listSystemLogs(query);
    res.status(200).json({ success: true, data });
};

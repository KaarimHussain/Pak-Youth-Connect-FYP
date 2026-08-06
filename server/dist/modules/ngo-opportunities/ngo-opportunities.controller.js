import { UnauthorizedError } from "../../common/errors/app-error.js";
import { listNgoApplicantsQuerySchema, listNgoOpportunitiesQuerySchema } from "./schemas/ngo-opportunities.schemas.js";
import { NgoOpportunitiesService } from "./ngo-opportunities.service.js";
const service = new NgoOpportunitiesService();
const userIdOrThrow = (req) => {
    const userId = req.user?.id;
    if (!userId)
        throw new UnauthorizedError("Authentication is required");
    return userId;
};
export const createNgoOpportunity = async (req, res) => {
    const data = await service.createOpportunity(userIdOrThrow(req), req.body);
    res.status(201).json({ success: true, message: "Opportunity created", data });
};
export const listNgoOpportunities = async (req, res) => {
    const query = listNgoOpportunitiesQuerySchema.parse(req.query);
    const data = await service.listOwnOpportunities(userIdOrThrow(req), query);
    res.status(200).json({ success: true, data });
};
export const updateNgoOpportunity = async (req, res) => {
    const data = await service.updateOpportunity(userIdOrThrow(req), req.params.opportunityId, req.body);
    res.status(200).json({ success: true, message: "Opportunity updated", data });
};
export const closeNgoOpportunity = async (req, res) => {
    const data = await service.closeOpportunity(userIdOrThrow(req), req.params.opportunityId);
    res.status(200).json({ success: true, message: "Opportunity closed", data });
};
export const publishNgoOpportunity = async (req, res) => {
    const data = await service.publishOpportunity(userIdOrThrow(req), req.params.opportunityId);
    res.status(200).json({ success: true, message: "Opportunity published", data });
};
export const listApplicantsForOpportunity = async (req, res) => {
    const data = await service.listApplicantsByOpportunity(userIdOrThrow(req), req.params.opportunityId);
    res.status(200).json({ success: true, data });
};
export const listNgoApplicants = async (req, res) => {
    const query = listNgoApplicantsQuerySchema.parse(req.query);
    const data = await service.listAllApplicants(userIdOrThrow(req), query);
    res.status(200).json({ success: true, data });
};
export const getNgoDashboardSummary = async (req, res) => {
    const data = await service.getDashboardSummary(userIdOrThrow(req));
    res.status(200).json({ success: true, data });
};
export const getNgoAnalytics = async (req, res) => {
    const data = await service.getAnalytics(userIdOrThrow(req));
    res.status(200).json({ success: true, data });
};
export const updateApplicantStatus = async (req, res) => {
    const data = await service.updateApplicantStatus(userIdOrThrow(req), req.params.applicationId, req.body.status, req.body.message);
    res.status(200).json({ success: true, message: "Application status updated", data });
};
export const getNgoProfile = async (req, res) => {
    const data = await service.getNgoProfile(userIdOrThrow(req));
    res.status(200).json({ success: true, data });
};
export const updateNgoProfile = async (req, res) => {
    const data = await service.updateNgoProfile(userIdOrThrow(req), req.body);
    res.status(200).json({ success: true, message: "Profile updated", data });
};

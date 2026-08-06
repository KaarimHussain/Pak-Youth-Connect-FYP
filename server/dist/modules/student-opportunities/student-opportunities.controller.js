import { UnauthorizedError } from "../../common/errors/app-error.js";
import { listOpportunitiesQuerySchema } from "./schemas/student-opportunities.schemas.js";
import { StudentOpportunitiesService } from "./student-opportunities.service.js";
const service = new StudentOpportunitiesService();
const getUserId = (req) => {
    const userId = req.user?.id;
    if (!userId) {
        throw new UnauthorizedError("Authentication is required");
    }
    return userId;
};
export const listOpportunities = async (req, res) => {
    const query = listOpportunitiesQuerySchema.parse(req.query);
    const data = await service.listActiveOpportunities(query);
    res.status(200).json({ success: true, data });
};
export const getOpportunityDetails = async (req, res) => {
    const data = await service.getOpportunityDetails(req.params.opportunityId);
    res.status(200).json({ success: true, data });
};
export const saveOpportunity = async (req, res) => {
    await service.saveOpportunity(getUserId(req), req.body.opportunityId);
    res.status(201).json({ success: true, message: "Opportunity saved", data: null });
};
export const listSavedOpportunities = async (req, res) => {
    const data = await service.listSavedOpportunities(getUserId(req));
    res.status(200).json({ success: true, data });
};
export const removeSavedOpportunity = async (req, res) => {
    await service.removeSavedOpportunity(getUserId(req), req.params.opportunityId);
    res.status(200).json({ success: true, message: "Saved opportunity removed", data: null });
};
export const removeSavedOpportunitiesBatch = async (req, res) => {
    await service.removeSavedOpportunitiesBatch(getUserId(req), req.body.opportunityIds);
    res.status(200).json({ success: true, message: "Saved opportunities removed", data: null });
};
export const applyToOpportunity = async (req, res) => {
    const data = await service.applyToOpportunity(getUserId(req), req.body);
    res.status(201).json({ success: true, message: "Application submitted", data });
};
export const listMyApplications = async (req, res) => {
    const data = await service.listMyApplications(getUserId(req));
    res.status(200).json({ success: true, data });
};
export const getRecommendedOpportunities = async (req, res) => {
    const data = await service.getRecommendedOpportunities(getUserId(req));
    res.status(200).json({ success: true, data });
};

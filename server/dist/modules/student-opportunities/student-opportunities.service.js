import { ApplicationStatus, OpportunityStatus } from "@prisma/client";
import { ConflictError, NotFoundError, ValidationError } from "../../common/errors/app-error.js";
import { prisma } from "../../db/prisma.js";
import { notificationsService } from "../notifications/notifications.service.js";
function scoreOpportunity(opportunity, studentSkills, studentCity) {
    let score = 0;
    // Skills match: up to 50 points
    if (opportunity.requiredSkills.length === 0) {
        score += 50;
    }
    else {
        const normalizedStudentSkills = studentSkills.map((s) => s.toLowerCase());
        const matched = opportunity.requiredSkills.filter((rs) => normalizedStudentSkills.includes(rs.toLowerCase())).length;
        score += Math.round((matched / opportunity.requiredSkills.length) * 50);
    }
    // Location match: up to 30 points
    if (opportunity.locationType === "REMOTE") {
        score += 30;
    }
    else if (studentCity && opportunity.city) {
        if (opportunity.city.toLowerCase() === studentCity.toLowerCase())
            score += 30;
    }
    // Type preference: VOLUNTEER gets full 20pts, others get 10pts
    score += opportunity.type === "VOLUNTEER" ? 20 : 10;
    return score;
}
export class StudentOpportunitiesService {
    async listActiveOpportunities(query) {
        const skip = (query.page - 1) * query.pageSize;
        const where = {
            status: OpportunityStatus.ACTIVE,
            applicationDeadline: { gt: new Date() },
            ...(query.type ? { type: query.type } : {}),
            ...(query.locationType ? { locationType: query.locationType } : {}),
            ...(query.city ? { city: { equals: query.city, mode: "insensitive" } } : {}),
            ...(query.duration ? { duration: { contains: query.duration, mode: "insensitive" } } : {}),
            ...(query.requiredSkill ? { requiredSkills: { has: query.requiredSkill } } : {}),
            ...(query.search
                ? {
                    OR: [
                        { title: { contains: query.search, mode: "insensitive" } },
                        { description: { contains: query.search, mode: "insensitive" } }
                    ]
                }
                : {})
        };
        let orderBy = { createdAt: "desc" };
        if (query.sortBy === "deadline")
            orderBy = { applicationDeadline: "asc" };
        const [items, total] = await Promise.all([
            prisma.opportunity.findMany({
                where,
                include: {
                    ngo: { select: { id: true, name: true } },
                    _count: { select: { applications: true } }
                },
                orderBy,
                skip,
                take: query.pageSize
            }),
            prisma.opportunity.count({ where })
        ]);
        return {
            items,
            meta: { page: query.page, pageSize: query.pageSize, total }
        };
    }
    async getOpportunityDetails(opportunityId) {
        const opportunity = await prisma.opportunity.findFirst({
            where: {
                id: opportunityId,
                status: OpportunityStatus.ACTIVE
            },
            include: {
                ngo: true,
                _count: { select: { applications: true } }
            }
        });
        if (!opportunity)
            throw new NotFoundError("Opportunity not found");
        return opportunity;
    }
    async saveOpportunity(userId, opportunityId) {
        const opportunity = await prisma.opportunity.findUnique({ where: { id: opportunityId } });
        if (!opportunity || opportunity.status !== OpportunityStatus.ACTIVE) {
            throw new NotFoundError("Opportunity not found");
        }
        try {
            await prisma.savedOpportunity.create({
                data: { userId, opportunityId }
            });
        }
        catch {
            throw new ConflictError("Opportunity is already saved");
        }
    }
    async listSavedOpportunities(userId) {
        return prisma.savedOpportunity.findMany({
            where: { userId },
            include: {
                opportunity: {
                    include: {
                        ngo: { select: { id: true, name: true } },
                        _count: { select: { applications: true } }
                    }
                }
            },
            orderBy: { createdAt: "desc" }
        });
    }
    async removeSavedOpportunity(userId, opportunityId) {
        await prisma.savedOpportunity.deleteMany({
            where: { userId, opportunityId }
        });
    }
    async removeSavedOpportunitiesBatch(userId, opportunityIds) {
        await prisma.savedOpportunity.deleteMany({
            where: { userId, opportunityId: { in: opportunityIds } }
        });
    }
    async applyToOpportunity(userId, input) {
        const config = await prisma.systemConfig.findFirst({
            orderBy: { createdAt: "asc" }
        });
        const maxApplicationsPerStudent = config?.maxApplicationsPerStudent ?? 20;
        const currentApplicationCount = await prisma.application.count({
            where: {
                userId,
                status: {
                    not: ApplicationStatus.WITHDRAWN
                }
            }
        });
        if (currentApplicationCount >= maxApplicationsPerStudent) {
            throw new ValidationError(`You have reached the maximum of ${maxApplicationsPerStudent} applications allowed.`);
        }
        const opportunity = await prisma.opportunity.findUnique({
            where: { id: input.opportunityId }
        });
        if (!opportunity || opportunity.status !== OpportunityStatus.ACTIVE) {
            throw new NotFoundError("Opportunity is not available");
        }
        if (opportunity.applicationDeadline.getTime() <= Date.now()) {
            throw new ValidationError("Application deadline has passed");
        }
        const existing = await prisma.application.findUnique({
            where: {
                userId_opportunityId: {
                    userId,
                    opportunityId: input.opportunityId
                }
            }
        });
        if (existing) {
            throw new ConflictError("You have already applied to this opportunity");
        }
        const created = await prisma.$transaction(async (tx) => {
            const application = await tx.application.create({
                data: {
                    userId,
                    opportunityId: input.opportunityId,
                    resumeUrl: input.resumeUrl,
                    coverLetter: input.coverLetter?.trim(),
                    status: ApplicationStatus.SUBMITTED
                }
            });
            await tx.applicationStatusHistory.create({
                data: {
                    applicationId: application.id,
                    fromStatus: null,
                    toStatus: ApplicationStatus.SUBMITTED,
                    note: "Application submitted",
                    changedByUserId: userId
                }
            });
            return application;
        });
        await notificationsService.createNotification({
            userId,
            type: "APPLICATION_SUBMITTED",
            title: "Application submitted",
            body: "Your application was submitted successfully.",
            metadata: { applicationId: created.id, opportunityId: input.opportunityId },
            email: {
                subject: "Application received",
                bodyText: "Your application has been submitted and is now under review."
            }
        });
        const ngoAdmins = await prisma.ngoAdminMembership.findMany({
            where: { ngoId: opportunity.ngoId },
            select: { userId: true }
        });
        await Promise.all(ngoAdmins.map((admin) => notificationsService.createNotification({
            userId: admin.userId,
            type: "SYSTEM_ANNOUNCEMENT",
            title: "New application received",
            body: `A new application was submitted for "${opportunity.title}".`,
            metadata: { applicationId: created.id, opportunityId: input.opportunityId }
        })));
        return created;
    }
    async getRecommendedOpportunities(userId, limit = 6) {
        const [student, appliedIds] = await Promise.all([
            prisma.user.findUnique({ where: { id: userId }, select: { skills: true, city: true } }),
            prisma.application.findMany({ where: { userId }, select: { opportunityId: true } })
        ]);
        const excludedIds = appliedIds.map((a) => a.opportunityId);
        const candidates = await prisma.opportunity.findMany({
            where: {
                status: OpportunityStatus.ACTIVE,
                applicationDeadline: { gt: new Date() },
                id: { notIn: excludedIds.length > 0 ? excludedIds : ["__none__"] }
            },
            include: {
                ngo: { select: { id: true, name: true } },
                _count: { select: { applications: true } }
            },
            take: 60
        });
        const studentSkills = student?.skills ?? [];
        const studentCity = student?.city ?? null;
        const scored = candidates
            .map((opp) => ({
            ...opp,
            matchScore: scoreOpportunity(opp, studentSkills, studentCity)
        }))
            .sort((a, b) => b.matchScore - a.matchScore)
            .slice(0, limit);
        return scored;
    }
    async listMyApplications(userId) {
        return prisma.application.findMany({
            where: { userId },
            include: {
                opportunity: {
                    include: {
                        ngo: { select: { id: true, name: true, contactEmail: true, officialWebsite: true } }
                    }
                },
                statusHistory: {
                    orderBy: { createdAt: "asc" }
                }
            },
            orderBy: { createdAt: "desc" }
        });
    }
}

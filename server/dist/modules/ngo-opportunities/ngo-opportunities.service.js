import { ApplicationStatus, NgoVerificationStatus, OpportunityStatus } from "@prisma/client";
import { ForbiddenError, NotFoundError, ValidationError } from "../../common/errors/app-error.js";
import { prisma } from "../../db/prisma.js";
import { notificationsService } from "../notifications/notifications.service.js";
const isAtLeastSevenDaysAhead = (date) => {
    const now = Date.now();
    const deltaMs = date.getTime() - now;
    return deltaMs >= 7 * 24 * 60 * 60 * 1000;
};
const allowedTransitions = {
    SUBMITTED: [ApplicationStatus.UNDER_REVIEW, ApplicationStatus.INTERVIEW, ApplicationStatus.ACCEPTED, ApplicationStatus.REJECTED],
    UNDER_REVIEW: [ApplicationStatus.INTERVIEW, ApplicationStatus.REJECTED],
    INTERVIEW: [ApplicationStatus.ACCEPTED, ApplicationStatus.REJECTED],
    ACCEPTED: [],
    REJECTED: [],
    WITHDRAWN: []
};
export class NgoOpportunitiesService {
    async getAdminNgoOrThrow(userId) {
        const membership = await prisma.ngoAdminMembership.findFirst({
            where: { userId },
            include: { ngo: true }
        });
        if (!membership)
            throw new ForbiddenError("No NGO membership found for this user");
        if (membership.ngo.status !== NgoVerificationStatus.APPROVED) {
            throw new ForbiddenError("Only verified NGOs can manage opportunities");
        }
        return membership.ngo;
    }
    async createOpportunity(userId, input) {
        const ngo = await this.getAdminNgoOrThrow(userId);
        const deadline = new Date(input.applicationDeadline);
        if (input.status === "ACTIVE" && !isAtLeastSevenDaysAhead(deadline)) {
            throw new ValidationError("Application deadline must be at least 7 days in the future for active opportunities");
        }
        return prisma.opportunity.create({
            data: {
                ngoId: ngo.id,
                title: input.title.trim(),
                description: input.description.trim(),
                type: input.type,
                locationType: input.locationType,
                city: input.city?.trim(),
                duration: input.duration.trim(),
                commitmentHours: input.commitmentHours,
                requiredSkills: input.requiredSkills,
                applicationDeadline: deadline,
                status: input.status
            }
        });
    }
    async listOwnOpportunities(userId, query) {
        const ngo = await this.getAdminNgoOrThrow(userId);
        const skip = (query.page - 1) * query.pageSize;
        const where = {
            ngoId: ngo.id,
            ...(query.status ? { status: query.status } : {})
        };
        const [items, total] = await Promise.all([
            prisma.opportunity.findMany({
                where,
                include: {
                    _count: {
                        select: {
                            applications: true
                        }
                    }
                },
                orderBy: { createdAt: "desc" },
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
    async updateOpportunity(userId, opportunityId, input) {
        const ngo = await this.getAdminNgoOrThrow(userId);
        const existing = await prisma.opportunity.findUnique({ where: { id: opportunityId } });
        if (!existing || existing.ngoId !== ngo.id) {
            throw new NotFoundError("Opportunity not found");
        }
        const nextStatus = input.status ?? existing.status;
        const nextDeadline = input.applicationDeadline ? new Date(input.applicationDeadline) : existing.applicationDeadline;
        if (nextStatus === OpportunityStatus.ACTIVE && !isAtLeastSevenDaysAhead(nextDeadline)) {
            throw new ValidationError("Application deadline must be at least 7 days in the future for active opportunities");
        }
        return prisma.opportunity.update({
            where: { id: opportunityId },
            data: {
                title: input.title?.trim(),
                description: input.description?.trim(),
                type: input.type,
                locationType: input.locationType,
                city: input.city?.trim(),
                duration: input.duration?.trim(),
                commitmentHours: input.commitmentHours,
                requiredSkills: input.requiredSkills,
                applicationDeadline: input.applicationDeadline ? new Date(input.applicationDeadline) : undefined,
                status: nextStatus
            }
        });
    }
    async closeOpportunity(userId, opportunityId) {
        const ngo = await this.getAdminNgoOrThrow(userId);
        const opportunity = await prisma.opportunity.findUnique({ where: { id: opportunityId } });
        if (!opportunity || opportunity.ngoId !== ngo.id) {
            throw new NotFoundError("Opportunity not found");
        }
        if (opportunity.status === OpportunityStatus.CLOSED) {
            return opportunity;
        }
        const result = await prisma.$transaction(async (tx) => {
            const closed = await tx.opportunity.update({
                where: { id: opportunityId },
                data: { status: OpportunityStatus.CLOSED }
            });
            const pending = await tx.application.findMany({
                where: {
                    opportunityId,
                    status: { in: [ApplicationStatus.SUBMITTED, ApplicationStatus.UNDER_REVIEW, ApplicationStatus.INTERVIEW] }
                }
            });
            for (const app of pending) {
                await tx.application.update({
                    where: { id: app.id },
                    data: { status: ApplicationStatus.REJECTED }
                });
                await tx.applicationStatusHistory.create({
                    data: {
                        applicationId: app.id,
                        fromStatus: app.status,
                        toStatus: ApplicationStatus.REJECTED,
                        note: "Opportunity was closed by NGO",
                        changedByUserId: userId
                    }
                });
            }
            return closed;
        });
        return result;
    }
    async publishOpportunity(userId, opportunityId) {
        const ngo = await this.getAdminNgoOrThrow(userId);
        const opportunity = await prisma.opportunity.findUnique({ where: { id: opportunityId } });
        if (!opportunity || opportunity.ngoId !== ngo.id) {
            throw new NotFoundError("Opportunity not found");
        }
        if (opportunity.status !== OpportunityStatus.DRAFT) {
            throw new ValidationError("Only draft opportunities can be submitted for review");
        }
        return prisma.opportunity.update({
            where: { id: opportunityId },
            data: { status: OpportunityStatus.PENDING_REVIEW }
        });
    }
    async listApplicantsByOpportunity(userId, opportunityId) {
        const ngo = await this.getAdminNgoOrThrow(userId);
        const opportunity = await prisma.opportunity.findUnique({ where: { id: opportunityId } });
        if (!opportunity || opportunity.ngoId !== ngo.id) {
            throw new NotFoundError("Opportunity not found");
        }
        return prisma.application.findMany({
            where: { opportunityId },
            include: {
                user: {
                    select: {
                        id: true,
                        fullName: true,
                        email: true
                    }
                },
                statusHistory: {
                    orderBy: { createdAt: "asc" }
                }
            },
            orderBy: { createdAt: "desc" }
        });
    }
    async listAllApplicants(userId, query) {
        const ngo = await this.getAdminNgoOrThrow(userId);
        const skip = (query.page - 1) * query.pageSize;
        const where = {
            opportunity: { ngoId: ngo.id },
            ...(query.status ? { status: query.status } : {}),
            ...(query.search
                ? {
                    OR: [
                        { user: { fullName: { contains: query.search, mode: "insensitive" } } },
                        { user: { email: { contains: query.search, mode: "insensitive" } } },
                        { opportunity: { title: { contains: query.search, mode: "insensitive" } } }
                    ]
                }
                : {})
        };
        const [items, total] = await Promise.all([
            prisma.application.findMany({
                where,
                include: {
                    user: { select: { id: true, fullName: true, email: true } },
                    opportunity: { select: { id: true, title: true, city: true, locationType: true } },
                    statusHistory: { orderBy: { createdAt: "asc" } }
                },
                orderBy: { createdAt: "desc" },
                skip,
                take: query.pageSize
            }),
            prisma.application.count({ where })
        ]);
        return { items, meta: { page: query.page, pageSize: query.pageSize, total } };
    }
    async getDashboardSummary(userId) {
        const ngo = await this.getAdminNgoOrThrow(userId);
        const [activePosts, totalApplicants, profileViews, acceptedCount, recentApplicants, activeOpportunities] = await Promise.all([
            prisma.opportunity.count({ where: { ngoId: ngo.id, status: OpportunityStatus.ACTIVE } }),
            prisma.application.count({ where: { opportunity: { ngoId: ngo.id } } }),
            prisma.opportunity.aggregate({
                where: { ngoId: ngo.id },
                _sum: { commitmentHours: true }
            }),
            prisma.application.count({ where: { opportunity: { ngoId: ngo.id }, status: ApplicationStatus.ACCEPTED } }),
            prisma.application.findMany({
                where: { opportunity: { ngoId: ngo.id } },
                include: {
                    user: { select: { fullName: true, email: true } },
                    opportunity: { select: { title: true } }
                },
                orderBy: { createdAt: "desc" },
                take: 5
            }),
            prisma.opportunity.findMany({
                where: { ngoId: ngo.id, status: OpportunityStatus.ACTIVE },
                include: { _count: { select: { applications: true } } },
                orderBy: { createdAt: "desc" },
                take: 5
            })
        ]);
        const approvalRate = totalApplicants === 0 ? 0 : Math.round((acceptedCount / totalApplicants) * 100);
        return {
            ngo: {
                id: ngo.id,
                name: ngo.name,
                status: ngo.status
            },
            stats: {
                activePosts,
                totalApplicants,
                profileViews: profileViews._sum.commitmentHours ?? 0,
                approvalRate
            },
            recentApplicants,
            activeOpportunities
        };
    }
    async updateApplicantStatus(userId, applicationId, nextStatus, message) {
        const ngo = await this.getAdminNgoOrThrow(userId);
        const application = await prisma.application.findUnique({
            where: { id: applicationId },
            include: { opportunity: true }
        });
        if (!application || application.opportunity.ngoId !== ngo.id) {
            throw new NotFoundError("Application not found");
        }
        const transitions = allowedTransitions[application.status];
        if (!transitions.includes(nextStatus)) {
            throw new ValidationError(`Invalid status transition from ${application.status} to ${nextStatus}`);
        }
        const updated = await prisma.$transaction(async (tx) => {
            const updated = await tx.application.update({
                where: { id: applicationId },
                data: { status: nextStatus }
            });
            await tx.applicationStatusHistory.create({
                data: {
                    applicationId,
                    fromStatus: application.status,
                    toStatus: nextStatus,
                    note: message?.trim(),
                    changedByUserId: userId
                }
            });
            return updated;
        });
        await notificationsService.createNotification({
            userId: application.userId,
            type: "APPLICATION_STATUS_CHANGED",
            title: "Application status updated",
            body: `Your application status is now ${nextStatus.replace("_", " ")}.`,
            metadata: {
                applicationId,
                opportunityId: application.opportunityId,
                status: nextStatus
            },
            email: {
                subject: "Application status updated",
                bodyText: `Your application status is now ${nextStatus.replace("_", " ")}.`
            }
        });
        return updated;
    }
    async getNgoProfile(userId) {
        const membership = await prisma.ngoAdminMembership.findFirst({
            where: { userId },
            include: { ngo: true }
        });
        if (!membership)
            throw new ForbiddenError("No NGO membership found for this user");
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { id: true, fullName: true, email: true, createdAt: true }
        });
        const stats = await Promise.all([
            prisma.opportunity.count({ where: { ngoId: membership.ngo.id } }),
            prisma.opportunity.count({ where: { ngoId: membership.ngo.id, status: "ACTIVE" } }),
            prisma.application.count({ where: { opportunity: { ngoId: membership.ngo.id } } }),
            prisma.application.count({ where: { opportunity: { ngoId: membership.ngo.id }, status: "ACCEPTED" } })
        ]);
        return {
            user,
            ngo: membership.ngo,
            stats: {
                totalOpportunities: stats[0],
                activeOpportunities: stats[1],
                totalApplicants: stats[2],
                totalAccepted: stats[3]
            }
        };
    }
    async updateNgoProfile(userId, input) {
        const membership = await prisma.ngoAdminMembership.findFirst({
            where: { userId },
            include: { ngo: true }
        });
        if (!membership)
            throw new ForbiddenError("No NGO membership found for this user");
        const [updatedUser, updatedNgo] = await Promise.all([
            input.adminFullName
                ? prisma.user.update({ where: { id: userId }, data: { fullName: input.adminFullName.trim() }, select: { id: true, fullName: true, email: true } })
                : prisma.user.findUnique({ where: { id: userId }, select: { id: true, fullName: true, email: true } }),
            prisma.ngo.update({
                where: { id: membership.ngo.id },
                data: {
                    ...(input.missionStatement !== undefined ? { missionStatement: input.missionStatement.trim() } : {}),
                    ...(input.officialWebsite !== undefined ? { officialWebsite: input.officialWebsite || null } : {}),
                    ...(input.contactEmail !== undefined ? { contactEmail: input.contactEmail.trim() } : {}),
                    ...(input.contactPhone !== undefined ? { contactPhone: input.contactPhone?.trim() ?? null } : {})
                }
            })
        ]);
        return { user: updatedUser, ngo: updatedNgo };
    }
    async getAnalytics(userId) {
        const ngo = await this.getAdminNgoOrThrow(userId);
        const now = new Date();
        const start = new Date(now.getFullYear(), now.getMonth() - 5, 1);
        const end = new Date(now.getFullYear(), now.getMonth() + 1, 1);
        const [totalApplicants, acceptedCount, acceptedApps, recentApplications, topOpportunities] = await Promise.all([
            prisma.application.count({ where: { opportunity: { ngoId: ngo.id } } }),
            prisma.application.count({ where: { opportunity: { ngoId: ngo.id }, status: ApplicationStatus.ACCEPTED } }),
            prisma.application.findMany({
                where: { opportunity: { ngoId: ngo.id }, status: ApplicationStatus.ACCEPTED },
                include: { opportunity: { select: { commitmentHours: true } } }
            }),
            prisma.application.findMany({
                where: {
                    opportunity: { ngoId: ngo.id },
                    createdAt: { gte: start, lt: end }
                },
                select: { createdAt: true }
            }),
            prisma.opportunity.findMany({
                where: { ngoId: ngo.id },
                include: {
                    _count: {
                        select: {
                            applications: true
                        }
                    }
                },
                orderBy: {
                    applications: {
                        _count: "desc"
                    }
                },
                take: 5
            })
        ]);
        const monthlyMap = new Map();
        for (let i = 5; i >= 0; i -= 1) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
            monthlyMap.set(key, 0);
        }
        for (const app of recentApplications) {
            const d = new Date(app.createdAt);
            const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
            if (monthlyMap.has(key)) {
                monthlyMap.set(key, (monthlyMap.get(key) ?? 0) + 1);
            }
        }
        const monthlyEngagement = Array.from(monthlyMap.entries()).map(([key, applications]) => {
            const [year, month] = key.split("-").map(Number);
            const date = new Date(year, (month ?? 1) - 1, 1);
            return {
                key,
                month: date.toLocaleString("en-US", { month: "short" }),
                applications
            };
        });
        const totalVolunteerHours = acceptedApps.reduce((sum, app) => sum + (app.opportunity?.commitmentHours ?? 0), 0);
        const approvalRate = totalApplicants === 0 ? 0 : Math.round((acceptedCount / totalApplicants) * 100);
        return {
            summary: {
                volunteersEngaged: acceptedCount,
                hoursContributed: totalVolunteerHours,
                certificatesIssued: acceptedCount,
                impactScore: Number((Math.min(10, approvalRate / 10)).toFixed(1)),
                approvalRate
            },
            monthlyEngagement,
            topOpportunities: topOpportunities.map((o) => ({
                id: o.id,
                title: o.title,
                volunteers: o._count.applications
            }))
        };
    }
}

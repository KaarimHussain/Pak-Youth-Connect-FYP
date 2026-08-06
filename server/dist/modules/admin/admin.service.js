import { OpportunityStatus, UserStatus } from "@prisma/client";
import { NotFoundError, ValidationError } from "../../common/errors/app-error.js";
import { prisma } from "../../db/prisma.js";
export class AdminService {
    startOfDay(date) {
        return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
    }
    dateKey(date) {
        return this.startOfDay(date).toISOString().slice(0, 10);
    }
    async logAction(input) {
        await prisma.adminAuditLog.create({
            data: {
                adminUserId: input.adminUserId,
                action: input.action,
                targetType: input.targetType,
                targetId: input.targetId,
                details: input.details
            }
        });
    }
    async listUsers(query) {
        const skip = (query.page - 1) * query.pageSize;
        const where = {
            ...(query.role ? { role: query.role } : {}),
            ...(query.status ? { status: query.status } : {}),
            ...(query.joinedFrom || query.joinedTo
                ? {
                    createdAt: {
                        ...(query.joinedFrom ? { gte: new Date(query.joinedFrom) } : {}),
                        ...(query.joinedTo ? { lte: new Date(query.joinedTo) } : {})
                    }
                }
                : {})
        };
        const [items, total] = await Promise.all([
            prisma.user.findMany({
                where,
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    role: true,
                    status: true,
                    createdAt: true,
                    updatedAt: true,
                    suspendedAt: true,
                    deletedAt: true
                },
                orderBy: { createdAt: "desc" },
                skip,
                take: query.pageSize
            }),
            prisma.user.count({ where })
        ]);
        return { items, meta: { page: query.page, pageSize: query.pageSize, total } };
    }
    async listNgos(query) {
        const skip = (query.page - 1) * query.pageSize;
        const where = {
            ...(query.status ? { status: query.status } : {}),
            ...(query.search
                ? {
                    OR: [
                        { name: { contains: query.search, mode: "insensitive" } },
                        { registrationNumber: { contains: query.search, mode: "insensitive" } },
                        { contactEmail: { contains: query.search, mode: "insensitive" } }
                    ]
                }
                : {})
        };
        const [items, total] = await Promise.all([
            prisma.ngo.findMany({
                where,
                include: {
                    _count: {
                        select: {
                            opportunities: true
                        }
                    }
                },
                orderBy: { createdAt: "desc" },
                skip,
                take: query.pageSize
            }),
            prisma.ngo.count({ where })
        ]);
        return { items, meta: { page: query.page, pageSize: query.pageSize, total } };
    }
    async approveOpportunity(adminUserId, opportunityId) {
        const opportunity = await prisma.opportunity.findUnique({ where: { id: opportunityId } });
        if (!opportunity)
            throw new NotFoundError("Opportunity not found");
        if (opportunity.status !== OpportunityStatus.PENDING_REVIEW) {
            throw new ValidationError("Only opportunities pending review can be approved");
        }
        const updated = await prisma.opportunity.update({
            where: { id: opportunityId },
            data: { status: OpportunityStatus.ACTIVE }
        });
        await this.logAction({
            adminUserId,
            action: "OPPORTUNITY_APPROVED",
            targetType: "OPPORTUNITY",
            targetId: opportunityId
        });
        return updated;
    }
    async rejectOpportunity(adminUserId, opportunityId, reason) {
        const opportunity = await prisma.opportunity.findUnique({ where: { id: opportunityId } });
        if (!opportunity)
            throw new NotFoundError("Opportunity not found");
        if (opportunity.status !== OpportunityStatus.PENDING_REVIEW) {
            throw new ValidationError("Only opportunities pending review can be rejected");
        }
        const updated = await prisma.opportunity.update({
            where: { id: opportunityId },
            data: { status: OpportunityStatus.DRAFT }
        });
        await this.logAction({
            adminUserId,
            action: "OPPORTUNITY_REJECTED",
            targetType: "OPPORTUNITY",
            targetId: opportunityId,
            details: { reason }
        });
        return updated;
    }
    async listOpportunities(query) {
        const skip = (query.page - 1) * query.pageSize;
        const where = {
            ...(query.status ? { status: query.status } : {}),
            ...(query.search
                ? {
                    OR: [
                        { title: { contains: query.search, mode: "insensitive" } },
                        { description: { contains: query.search, mode: "insensitive" } },
                        { ngo: { name: { contains: query.search, mode: "insensitive" } } }
                    ]
                }
                : {})
        };
        const [items, total] = await Promise.all([
            prisma.opportunity.findMany({
                where,
                include: {
                    ngo: { select: { id: true, name: true } },
                    _count: { select: { applications: true } }
                },
                orderBy: { createdAt: "desc" },
                skip,
                take: query.pageSize
            }),
            prisma.opportunity.count({ where })
        ]);
        return { items, meta: { page: query.page, pageSize: query.pageSize, total } };
    }
    async updateUserStatus(adminUserId, userId, status, reason) {
        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user)
            throw new NotFoundError("User not found");
        if (user.id === adminUserId) {
            throw new ValidationError("You cannot update your own account status");
        }
        if (user.role === "PLATFORM_ADMIN") {
            throw new ValidationError("Platform admin accounts cannot be managed from this panel");
        }
        if (user.status === UserStatus.DELETED) {
            throw new ValidationError("Deleted users cannot be reactivated or suspended");
        }
        const updated = await prisma.user.update({
            where: { id: userId },
            data: {
                status,
                suspendedAt: status === UserStatus.SUSPENDED ? new Date() : null
            }
        });
        await this.logAction({
            adminUserId,
            action: status === UserStatus.SUSPENDED ? "USER_SUSPENDED" : "USER_ACTIVATED",
            targetType: "USER",
            targetId: userId,
            details: { reason }
        });
        return updated;
    }
    async softDeleteUser(adminUserId, userId, reason) {
        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user)
            throw new NotFoundError("User not found");
        if (user.status === UserStatus.DELETED) {
            throw new ValidationError("User is already deleted");
        }
        const now = new Date();
        const purgeAfter = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);
        const updated = await prisma.user.update({
            where: { id: userId },
            data: {
                status: UserStatus.DELETED,
                deletedAt: now,
                purgeAfterAt: purgeAfter,
                suspendedAt: null
            }
        });
        await this.logAction({
            adminUserId,
            action: "USER_SOFT_DELETED",
            targetType: "USER",
            targetId: userId,
            details: { reason, purgeAfter }
        });
        return updated;
    }
    async listModerationQueue(query) {
        const skip = (query.page - 1) * query.pageSize;
        const where = {
            ...(query.status ? { status: query.status } : {})
        };
        const [items, total] = await Promise.all([
            prisma.contentReport.findMany({
                where,
                include: {
                    reportedByUser: {
                        select: { id: true, fullName: true, email: true }
                    },
                    moderatedByUser: {
                        select: { id: true, fullName: true, email: true }
                    }
                },
                orderBy: { createdAt: "desc" },
                skip,
                take: query.pageSize
            }),
            prisma.contentReport.count({ where })
        ]);
        return { items, meta: { page: query.page, pageSize: query.pageSize, total } };
    }
    async moderateReport(adminUserId, reportId, action, note) {
        const report = await prisma.contentReport.findUnique({ where: { id: reportId } });
        if (!report)
            throw new NotFoundError("Report not found");
        if (report.status === "RESOLVED")
            throw new ValidationError("Report is already resolved");
        const updated = await prisma.contentReport.update({
            where: { id: reportId },
            data: {
                status: "RESOLVED",
                moderationAction: action,
                moderatedByUserId: adminUserId,
                moderationNote: note?.trim()
            }
        });
        await this.logAction({
            adminUserId,
            action: "CONTENT_MODERATION_ACTION",
            targetType: "REPORT",
            targetId: reportId,
            details: { moderationAction: action, note }
        });
        return updated;
    }
    async getAnalyticsOverview() {
        const [users, ngos, opportunities, applications] = await Promise.all([
            prisma.user.groupBy({
                by: ["status"],
                _count: { status: true }
            }),
            prisma.ngo.groupBy({
                by: ["status"],
                _count: { status: true }
            }),
            prisma.opportunity.groupBy({
                by: ["status"],
                _count: { status: true }
            }),
            prisma.application.count()
        ]);
        return {
            users,
            ngos,
            opportunities,
            applications
        };
    }
    async getAnalyticsTimeSeries(days) {
        const from = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
        const [users, opportunities, applications] = await Promise.all([
            prisma.user.findMany({ where: { createdAt: { gte: from } }, select: { createdAt: true } }),
            prisma.opportunity.findMany({ where: { createdAt: { gte: from } }, select: { createdAt: true } }),
            prisma.application.findMany({ where: { createdAt: { gte: from } }, select: { createdAt: true } })
        ]);
        const bucket = {};
        for (let i = 0; i < days; i++) {
            const d = new Date(Date.now() - (days - 1 - i) * 24 * 60 * 60 * 1000);
            const key = this.dateKey(d);
            bucket[key] = { users: 0, opportunities: 0, applications: 0 };
        }
        for (const item of users) {
            const key = this.dateKey(item.createdAt);
            if (bucket[key])
                bucket[key].users += 1;
        }
        for (const item of opportunities) {
            const key = this.dateKey(item.createdAt);
            if (bucket[key])
                bucket[key].opportunities += 1;
        }
        for (const item of applications) {
            const key = this.dateKey(item.createdAt);
            if (bucket[key])
                bucket[key].applications += 1;
        }
        return Object.entries(bucket).map(([date, value]) => ({ date, ...value }));
    }
    async getGeoDistribution(limit) {
        const grouped = await prisma.opportunity.groupBy({
            by: ["city"],
            where: {
                city: { not: null }
            },
            _count: { city: true },
            orderBy: {
                _count: { city: "desc" }
            },
            take: limit
        });
        return grouped.map((item) => ({
            city: item.city,
            opportunities: item._count.city
        }));
    }
    async getSystemConfig() {
        const config = await prisma.systemConfig.findFirst({
            orderBy: { createdAt: "asc" }
        });
        if (config)
            return config;
        return prisma.systemConfig.create({
            data: {}
        });
    }
    async updateSystemConfig(adminUserId, input) {
        const existing = await prisma.systemConfig.findFirst({
            orderBy: { createdAt: "asc" }
        });
        const updated = existing
            ? await prisma.systemConfig.update({
                where: { id: existing.id },
                data: {
                    maxApplicationsPerStudent: input.maxApplicationsPerStudent,
                    opportunityPostingLimitPerNgo: input.opportunityPostingLimitPerNgo,
                    verificationDocRequirements: input.verificationDocRequirements
                }
            })
            : await prisma.systemConfig.create({
                data: {
                    maxApplicationsPerStudent: input.maxApplicationsPerStudent ?? 20,
                    opportunityPostingLimitPerNgo: input.opportunityPostingLimitPerNgo ?? 100,
                    verificationDocRequirements: input.verificationDocRequirements
                }
            });
        await this.logAction({
            adminUserId,
            action: "SYSTEM_CONFIG_UPDATED",
            targetType: "SYSTEM_CONFIG",
            targetId: updated.id,
            details: input
        });
        return updated;
    }
    async listSystemLogs(query) {
        const skip = (query.page - 1) * query.pageSize;
        const where = query.level ? { level: query.level.toUpperCase() } : {};
        const [items, total] = await Promise.all([
            prisma.systemLog.findMany({
                where,
                orderBy: { createdAt: "desc" },
                skip,
                take: query.pageSize
            }),
            prisma.systemLog.count({ where })
        ]);
        return { items, meta: { page: query.page, pageSize: query.pageSize, total } };
    }
    async listAuditLogs(query) {
        const skip = (query.page - 1) * query.pageSize;
        const [items, total] = await Promise.all([
            prisma.adminAuditLog.findMany({
                include: {
                    adminUser: {
                        select: { id: true, fullName: true, email: true }
                    }
                },
                orderBy: { createdAt: "desc" },
                skip,
                take: query.pageSize
            }),
            prisma.adminAuditLog.count()
        ]);
        return { items, meta: { page: query.page, pageSize: query.pageSize, total } };
    }
}

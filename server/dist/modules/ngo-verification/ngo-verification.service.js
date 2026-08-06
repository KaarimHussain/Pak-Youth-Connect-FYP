import { NgoVerificationStatus } from "@prisma/client";
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from "../../common/errors/app-error.js";
import { prisma } from "../../db/prisma.js";
import { hashPassword, passwordMeetsPolicy } from "../auth/auth.utils.js";
import { notificationsService } from "../notifications/notifications.service.js";
export class NgoVerificationService {
    async registerNgo(input) {
        if (!passwordMeetsPolicy(input.adminPassword)) {
            throw new ValidationError("Admin password must include at least 8 characters, 1 uppercase letter, 1 number, and 1 special character");
        }
        const normalizedAdminEmail = input.adminEmail.toLowerCase();
        const normalizedContactEmail = input.contactEmail.toLowerCase();
        const [existingUser, existingNgo] = await Promise.all([
            prisma.user.findUnique({ where: { email: normalizedAdminEmail } }),
            prisma.ngo.findUnique({ where: { registrationNumber: input.registrationNumber } })
        ]);
        if (existingUser) {
            throw new ConflictError("Admin email is already registered");
        }
        if (existingNgo) {
            throw new ConflictError("NGO with this registration number already exists");
        }
        const passwordHash = await hashPassword(input.adminPassword);
        const created = await prisma.$transaction(async (tx) => {
            const user = await tx.user.create({
                data: {
                    fullName: input.adminFullName.trim(),
                    email: normalizedAdminEmail,
                    emailVerifiedAt: new Date(),
                    passwordHash,
                    role: "NGO_ADMIN"
                }
            });
            const ngo = await tx.ngo.create({
                data: {
                    name: input.organizationName.trim(),
                    registrationNumber: input.registrationNumber.trim(),
                    missionStatement: input.missionStatement.trim(),
                    officialWebsite: input.officialWebsite?.trim(),
                    contactEmail: normalizedContactEmail,
                    contactPhone: input.contactPhone?.trim(),
                    status: NgoVerificationStatus.PENDING
                }
            });
            await tx.ngoAdminMembership.create({
                data: {
                    ngoId: ngo.id,
                    userId: user.id
                }
            });
            const verificationApp = await tx.ngoVerificationApplication.create({
                data: {
                    ngoId: ngo.id,
                    submittedByUserId: user.id,
                    status: NgoVerificationStatus.PENDING,
                    documents: {
                        create: input.documents.map((doc) => ({
                            type: doc.type,
                            fileName: doc.fileName,
                            mimeType: doc.mimeType,
                            fileSizeBytes: doc.fileSizeBytes,
                            storageKey: doc.storageKey,
                            secureUrl: doc.secureUrl,
                            expiresAt: doc.expiresAt ? new Date(doc.expiresAt) : undefined
                        }))
                    }
                }
            });
            return { ngoId: ngo.id, verificationApplicationId: verificationApp.id };
        });
        return created;
    }
    async resubmitNgoApplication(ngoId, actorUserId, input) {
        const ngo = await prisma.ngo.findUnique({
            where: { id: ngoId },
            include: {
                admins: true
            }
        });
        if (!ngo) {
            throw new NotFoundError("NGO not found");
        }
        const isNgoAdmin = ngo.admins.some((membership) => membership.userId === actorUserId);
        if (!isNgoAdmin) {
            throw new ForbiddenError("You can only resubmit your own NGO application");
        }
        if (ngo.status !== NgoVerificationStatus.REJECTED && ngo.status !== NgoVerificationStatus.RESUBMISSION_REQUIRED) {
            throw new ValidationError("Only rejected or resubmission-required NGOs can resubmit");
        }
        const result = await prisma.$transaction(async (tx) => {
            const updatedNgo = await tx.ngo.update({
                where: { id: ngoId },
                data: {
                    missionStatement: input.missionStatement?.trim(),
                    officialWebsite: input.officialWebsite?.trim(),
                    contactEmail: input.contactEmail?.toLowerCase().trim(),
                    contactPhone: input.contactPhone?.trim(),
                    status: NgoVerificationStatus.PENDING,
                    verificationNotes: null,
                    verificationReviewedAt: null
                }
            });
            const app = await tx.ngoVerificationApplication.create({
                data: {
                    ngoId,
                    submittedByUserId: actorUserId,
                    status: NgoVerificationStatus.PENDING,
                    documents: {
                        create: input.documents.map((doc) => ({
                            type: doc.type,
                            fileName: doc.fileName,
                            mimeType: doc.mimeType,
                            fileSizeBytes: doc.fileSizeBytes,
                            storageKey: doc.storageKey,
                            secureUrl: doc.secureUrl,
                            expiresAt: doc.expiresAt ? new Date(doc.expiresAt) : undefined
                        }))
                    }
                }
            });
            return { ngoId: updatedNgo.id, verificationApplicationId: app.id };
        });
        return result;
    }
    async getVerificationQueue(query) {
        const skip = (query.page - 1) * query.pageSize;
        const where = query.status ? { status: query.status } : {};
        const [items, total] = await Promise.all([
            prisma.ngoVerificationApplication.findMany({
                where,
                include: {
                    ngo: true,
                    documents: true,
                    submittedByUser: {
                        select: {
                            id: true,
                            fullName: true,
                            email: true
                        }
                    }
                },
                orderBy: {
                    submittedAt: "asc"
                },
                skip,
                take: query.pageSize
            }),
            prisma.ngoVerificationApplication.count({ where })
        ]);
        return {
            items,
            meta: {
                page: query.page,
                pageSize: query.pageSize,
                total
            }
        };
    }
    async getVerificationApplicationById(id) {
        const app = await prisma.ngoVerificationApplication.findUnique({
            where: { id },
            include: {
                ngo: true,
                documents: true,
                submittedByUser: {
                    select: {
                        id: true,
                        fullName: true,
                        email: true
                    }
                },
                reviewedByUser: {
                    select: {
                        id: true,
                        fullName: true,
                        email: true
                    }
                }
            }
        });
        if (!app) {
            throw new NotFoundError("Verification application not found");
        }
        return app;
    }
    async reviewVerificationApplication(input) {
        const app = await prisma.ngoVerificationApplication.findUnique({
            where: { id: input.verificationApplicationId },
            include: { ngo: true }
        });
        if (!app) {
            throw new NotFoundError("Verification application not found");
        }
        if (app.status !== NgoVerificationStatus.PENDING) {
            throw new ValidationError("Only pending verification applications can be reviewed");
        }
        if (input.decision === "APPROVE") {
            const result = await prisma.$transaction(async (tx) => {
                const updatedApp = await tx.ngoVerificationApplication.update({
                    where: { id: app.id },
                    data: {
                        status: NgoVerificationStatus.APPROVED,
                        reviewedAt: new Date(),
                        reviewedByUserId: input.reviewerUserId,
                        rejectionReason: null
                    }
                });
                const updatedNgo = await tx.ngo.update({
                    where: { id: app.ngoId },
                    data: {
                        status: NgoVerificationStatus.APPROVED,
                        verificationReviewedAt: new Date(),
                        verificationNotes: input.welcomeMessage?.trim() ?? "Approved"
                    }
                });
                return { application: updatedApp, ngo: updatedNgo };
            });
            const ngoAdmins = await prisma.ngoAdminMembership.findMany({
                where: { ngoId: app.ngoId },
                select: { userId: true }
            });
            await Promise.all(ngoAdmins.map((admin) => notificationsService.createNotification({
                userId: admin.userId,
                type: "NGO_VERIFICATION_APPROVED",
                title: "NGO verification approved",
                body: "Your organization has been verified and dashboard access is now active.",
                metadata: { ngoId: app.ngoId, verificationApplicationId: app.id },
                email: {
                    subject: "NGO verification approved",
                    bodyText: "Your organization has been verified and you can now use NGO dashboard features."
                }
            })));
            return result;
        }
        const result = await prisma.$transaction(async (tx) => {
            const updatedApp = await tx.ngoVerificationApplication.update({
                where: { id: app.id },
                data: {
                    status: NgoVerificationStatus.REJECTED,
                    rejectionReason: input.reason?.trim(),
                    reviewedAt: new Date(),
                    reviewedByUserId: input.reviewerUserId
                }
            });
            const updatedNgo = await tx.ngo.update({
                where: { id: app.ngoId },
                data: {
                    status: NgoVerificationStatus.REJECTED,
                    verificationReviewedAt: new Date(),
                    verificationNotes: input.reason?.trim()
                }
            });
            return { application: updatedApp, ngo: updatedNgo };
        });
        const ngoAdmins = await prisma.ngoAdminMembership.findMany({
            where: { ngoId: app.ngoId },
            select: { userId: true }
        });
        await Promise.all(ngoAdmins.map((admin) => notificationsService.createNotification({
            userId: admin.userId,
            type: "NGO_VERIFICATION_REJECTED",
            title: "NGO verification update",
            body: input.reason?.trim() ? `Verification rejected: ${input.reason.trim()}` : "NGO verification was rejected.",
            metadata: { ngoId: app.ngoId, verificationApplicationId: app.id },
            email: {
                subject: "NGO verification result",
                bodyText: input.reason?.trim() ? `Verification rejected: ${input.reason.trim()}` : "Your NGO verification submission was rejected."
            }
        })));
        return result;
    }
}

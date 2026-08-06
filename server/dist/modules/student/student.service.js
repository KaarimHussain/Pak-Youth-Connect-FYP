import { prisma } from "../../db/prisma.js";
import { NotFoundError } from "../../common/errors/app-error.js";
const certificateTiers = [
    { key: "BRONZE", title: "Bronze Volunteer", hours: 50 },
    { key: "SILVER", title: "Silver Volunteer", hours: 150 },
    { key: "GOLD", title: "Gold Volunteer", hours: 300 },
    { key: "PLATINUM", title: "Platinum Changemaker", hours: 500 }
];
export class StudentService {
    async getProfile(userId) {
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                fullName: true,
                email: true,
                role: true,
                status: true,
                createdAt: true,
                dateOfBirth: true,
                phone: true,
                address: true,
                city: true,
                instituteName: true,
                skills: true
            }
        });
        if (!user)
            throw new NotFoundError("User not found");
        const [applicationsTotal, applicationsAccepted, applicationsActive] = await Promise.all([
            prisma.application.count({ where: { userId } }),
            prisma.application.count({ where: { userId, status: "ACCEPTED" } }),
            prisma.application.count({ where: { userId, status: { in: ["SUBMITTED", "UNDER_REVIEW", "INTERVIEW"] } } })
        ]);
        const acceptedApps = await prisma.application.findMany({
            where: { userId, status: "ACCEPTED" },
            include: { opportunity: { select: { commitmentHours: true } } }
        });
        const totalVolunteerHours = acceptedApps.reduce((sum, app) => sum + (app.opportunity?.commitmentHours ?? 0), 0);
        return {
            user,
            stats: {
                applicationsTotal,
                applicationsAccepted,
                applicationsActive,
                totalVolunteerHours
            }
        };
    }
    async updateProfile(userId, input) {
        const updated = await prisma.user.update({
            where: { id: userId },
            data: {
                fullName: input.fullName.trim(),
                dateOfBirth: input.dateOfBirth ? new Date(input.dateOfBirth) : null,
                phone: input.phone?.trim() ?? null,
                address: input.address?.trim() ?? null,
                city: input.city?.trim() ?? null,
                instituteName: input.instituteName?.trim() ?? null,
                ...(input.skills !== undefined ? { skills: input.skills.map((s) => s.trim()).filter(Boolean) } : {})
            },
            select: {
                id: true,
                fullName: true,
                email: true,
                dateOfBirth: true,
                phone: true,
                address: true,
                city: true,
                instituteName: true,
                skills: true
            }
        });
        return updated;
    }
    async getCertificates(userId) {
        const [acceptedApps, user] = await Promise.all([
            prisma.application.findMany({
                where: { userId, status: "ACCEPTED" },
                include: { opportunity: { select: { commitmentHours: true } } }
            }),
            prisma.user.findUnique({ where: { id: userId }, select: { fullName: true } })
        ]);
        const totalVolunteerHours = acceptedApps.reduce((sum, app) => sum + (app.opportunity?.commitmentHours ?? 0), 0);
        const tiers = certificateTiers.map((tier) => {
            const earned = totalVolunteerHours >= tier.hours;
            const progress = Math.min(100, Math.round((totalVolunteerHours / tier.hours) * 100));
            return {
                ...tier,
                earned,
                progress
            };
        });
        const nextTier = tiers.find((t) => !t.earned) ?? null;
        return {
            totalVolunteerHours,
            volunteerName: user?.fullName ?? "Volunteer",
            tiers,
            nextTier
        };
    }
}

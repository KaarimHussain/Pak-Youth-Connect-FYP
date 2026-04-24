import { PrismaClient, UserRole, UserStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const ADMIN_EMAIL = process.env.ADMIN_SEED_EMAIL ?? "admin@pakyouth.pk";
const ADMIN_PASSWORD = process.env.ADMIN_SEED_PASSWORD ?? "Admin@123";
const ADMIN_FULL_NAME = process.env.ADMIN_SEED_FULL_NAME ?? "Platform Admin";

const run = async () => {
  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);

  const admin = await prisma.user.upsert({
    where: { email: ADMIN_EMAIL.toLowerCase() },
    update: {
      fullName: ADMIN_FULL_NAME,
      role: UserRole.PLATFORM_ADMIN,
      status: UserStatus.ACTIVE,
      emailVerifiedAt: new Date(),
      passwordHash,
      failedLogins: 0,
      lockedUntil: null,
      suspendedAt: null,
      deletedAt: null,
      purgeAfterAt: null
    },
    create: {
      email: ADMIN_EMAIL.toLowerCase(),
      fullName: ADMIN_FULL_NAME,
      role: UserRole.PLATFORM_ADMIN,
      status: UserStatus.ACTIVE,
      emailVerifiedAt: new Date(),
      passwordHash
    }
  });

  const existingConfig = await prisma.systemConfig.findFirst({
    orderBy: { createdAt: "asc" }
  });

  if (!existingConfig) {
    await prisma.systemConfig.create({
      data: {
        maxApplicationsPerStudent: 20,
        opportunityPostingLimitPerNgo: 100,
        verificationDocRequirements: {
          required: ["REGISTRATION_CERTIFICATE", "ORGANIZATION_PROFILE"],
          optional: ["TAX_EXEMPTION_PROOF"]
        }
      }
    });
  }

  console.log("Seed completed successfully.");
  console.log(`Admin email: ${admin.email}`);
  console.log(`Admin password: ${ADMIN_PASSWORD}`);
};

run()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });


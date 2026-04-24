import { Router } from "express";
import { requireAuth, requireRole } from "../../common/middleware/auth.js";
import { validateBody } from "../../common/middleware/validate.js";
import { asyncHandler } from "../../common/utils/async-handler.js";
import { getStudentCertificates, getStudentProfile, updateStudentProfile } from "./student.controller.js";
import { updateStudentProfileSchema } from "./schemas/student.schemas.js";

export const studentRouter = Router();

studentRouter.use(requireAuth, requireRole(["STUDENT"]));
studentRouter.get("/profile", asyncHandler(getStudentProfile));
studentRouter.patch("/profile", validateBody(updateStudentProfileSchema), asyncHandler(updateStudentProfile));
studentRouter.get("/certificates", asyncHandler(getStudentCertificates));


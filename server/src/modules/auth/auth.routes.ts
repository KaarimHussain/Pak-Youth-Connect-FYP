import { Router } from "express";
import { asyncHandler } from "../../common/utils/async-handler.js";
import { validateBody } from "../../common/middleware/validate.js";
import {
  forgotPasswordSchema,
  loginSchema,
  refreshTokenSchema,
  registerStudentSchema,
  resendVerificationCodeSchema,
  resetPasswordSchema,
  verifyEmailSchema
} from "./schemas/auth.schemas.js";
import {
  forgotPassword,
  login,
  logout,
  refreshToken,
  registerStudent,
  resendStudentVerificationCode,
  resetPassword,
  verifyStudentEmail
} from "./auth.controller.js";

export const authRouter = Router();

authRouter.post("/register/student", validateBody(registerStudentSchema), asyncHandler(registerStudent));
authRouter.post("/verify-email/student", validateBody(verifyEmailSchema), asyncHandler(verifyStudentEmail));
authRouter.post("/verify-email/student/resend", validateBody(resendVerificationCodeSchema), asyncHandler(resendStudentVerificationCode));
authRouter.post("/login", validateBody(loginSchema), asyncHandler(login));
authRouter.post("/refresh-token", validateBody(refreshTokenSchema), asyncHandler(refreshToken));
authRouter.post("/logout", validateBody(refreshTokenSchema), asyncHandler(logout));
authRouter.post("/forgot-password", validateBody(forgotPasswordSchema), asyncHandler(forgotPassword));
authRouter.post("/reset-password", validateBody(resetPasswordSchema), asyncHandler(resetPassword));

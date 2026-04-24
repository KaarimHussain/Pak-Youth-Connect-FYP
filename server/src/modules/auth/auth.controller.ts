import type { Request, Response } from "express";
import { AuthService } from "./auth.service.js";

const authService = new AuthService();

const getClientIp = (req: Request): string | undefined => {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.length > 0) {
    return forwarded.split(",")[0]?.trim();
  }
  return req.ip;
};

export const registerStudent = async (req: Request, res: Response): Promise<void> => {
  await authService.registerStudent(req.body);
  res.status(201).json({
    success: true,
    message: "Registration submitted. Please verify your email with the 6-digit code.",
    data: null
  });
};

export const verifyStudentEmail = async (req: Request, res: Response): Promise<void> => {
  await authService.verifyStudentEmail(req.body.email, req.body.code);
  res.status(200).json({
    success: true,
    message: "Email verified successfully.",
    data: null
  });
};

export const resendStudentVerificationCode = async (req: Request, res: Response): Promise<void> => {
  await authService.resendStudentVerificationCode(req.body.email);
  res.status(200).json({
    success: true,
    message: "If the account exists and is unverified, a new code has been sent.",
    data: null
  });
};

export const login = async (req: Request, res: Response): Promise<void> => {
  const result = await authService.login(req.body, req.headers["user-agent"], getClientIp(req));
  res.status(200).json({
    success: true,
    data: result
  });
};

export const refreshToken = async (req: Request, res: Response): Promise<void> => {
  const tokens = await authService.refreshAuthToken(req.body.refreshToken, req.headers["user-agent"], getClientIp(req));
  res.status(200).json({
    success: true,
    data: tokens
  });
};

export const logout = async (req: Request, res: Response): Promise<void> => {
  await authService.logout(req.body.refreshToken);
  res.status(200).json({
    success: true,
    message: "Logged out successfully.",
    data: null
  });
};

export const forgotPassword = async (req: Request, res: Response): Promise<void> => {
  await authService.forgotPassword(req.body.email);
  res.status(200).json({
    success: true,
    message: "If the account exists, a password reset link has been sent.",
    data: null
  });
};

export const resetPassword = async (req: Request, res: Response): Promise<void> => {
  await authService.resetPassword(req.body.token, req.body.newPassword);
  res.status(200).json({
    success: true,
    message: "Password reset successfully.",
    data: null
  });
};

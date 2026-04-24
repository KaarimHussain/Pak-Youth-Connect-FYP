import type { Request, Response } from "express";
import { UnauthorizedError } from "../../common/errors/app-error.js";
import { StudentService } from "./student.service.js";

const service = new StudentService();

const userIdOrThrow = (req: Request): string => {
  const userId = req.user?.id;
  if (!userId) throw new UnauthorizedError("Authentication is required");
  return userId;
};

export const getStudentProfile = async (req: Request, res: Response): Promise<void> => {
  const data = await service.getProfile(userIdOrThrow(req));
  res.status(200).json({ success: true, data });
};

export const updateStudentProfile = async (req: Request, res: Response): Promise<void> => {
  const data = await service.updateProfile(userIdOrThrow(req), req.body);
  res.status(200).json({ success: true, message: "Profile updated", data });
};

export const getStudentCertificates = async (req: Request, res: Response): Promise<void> => {
  const data = await service.getCertificates(userIdOrThrow(req));
  res.status(200).json({ success: true, data });
};


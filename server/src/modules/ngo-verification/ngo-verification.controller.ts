import type { Request, Response } from "express";
import { UnauthorizedError } from "../../common/errors/app-error.js";
import { ngoQueueQuerySchema } from "./schemas/ngo-verification.schemas.js";
import { NgoVerificationService } from "./ngo-verification.service.js";

const service = new NgoVerificationService();

export const registerNgo = async (req: Request, res: Response): Promise<void> => {
  const result = await service.registerNgo(req.body);
  res.status(201).json({
    success: true,
    message: "NGO registration submitted and marked as pending verification.",
    data: result
  });
};

export const resubmitNgoApplication = async (req: Request, res: Response): Promise<void> => {
  const userId = req.user?.id;
  if (!userId) {
    throw new UnauthorizedError("Authentication is required");
  }

  const result = await service.resubmitNgoApplication(req.params.ngoId, userId, req.body);
  res.status(200).json({
    success: true,
    message: "NGO verification application resubmitted successfully.",
    data: result
  });
};

export const getNgoVerificationQueue = async (req: Request, res: Response): Promise<void> => {
  const parsedQuery = ngoQueueQuerySchema.parse(req.query);
  const data = await service.getVerificationQueue(parsedQuery);
  res.status(200).json({
    success: true,
    data
  });
};

export const getNgoVerificationApplicationById = async (req: Request, res: Response): Promise<void> => {
  const data = await service.getVerificationApplicationById(req.params.verificationApplicationId);
  res.status(200).json({
    success: true,
    data
  });
};

export const reviewNgoVerificationApplication = async (req: Request, res: Response): Promise<void> => {
  const reviewerUserId = req.user?.id;
  if (!reviewerUserId) {
    throw new UnauthorizedError("Authentication is required");
  }

  const result = await service.reviewVerificationApplication({
    verificationApplicationId: req.params.verificationApplicationId,
    reviewerUserId,
    decision: req.body.decision,
    reason: req.body.reason,
    welcomeMessage: req.body.welcomeMessage
  });

  res.status(200).json({
    success: true,
    message: req.body.decision === "APPROVE" ? "NGO application approved." : "NGO application rejected.",
    data: result
  });
};

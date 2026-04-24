import type { NextFunction, Request, Response } from "express";
import { ForbiddenError, UnauthorizedError } from "../errors/app-error.js";
import { verifyAccessToken } from "../../modules/auth/auth.utils.js";

const extractBearerToken = (authorizationHeader?: string): string | null => {
  if (!authorizationHeader) return null;
  const [scheme, token] = authorizationHeader.split(" ");
  if (scheme !== "Bearer" || !token) return null;
  return token;
};

export const requireAuth = (req: Request, _res: Response, next: NextFunction): void => {
  const token = extractBearerToken(req.header("authorization"));
  if (!token) {
    next(new UnauthorizedError("Missing or invalid authorization token"));
    return;
  }

  try {
    const payload = verifyAccessToken(token);
    req.user = {
      id: payload.sub,
      email: payload.email,
      role: payload.role
    };
    next();
  } catch {
    next(new UnauthorizedError("Access token is invalid or expired"));
  }
};

export const requireRole =
  (roles: Array<"STUDENT" | "NGO_ADMIN" | "PLATFORM_ADMIN">) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new UnauthorizedError("Authentication is required"));
      return;
    }

    if (!roles.includes(req.user.role)) {
      next(new ForbiddenError("You do not have permission to perform this action"));
      return;
    }

    next();
  };


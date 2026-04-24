import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { SignOptions } from "jsonwebtoken";
import { env } from "../../config/env.js";
import { passwordMeetsPolicy } from "./password-policy.js";

type AuthTokenPayload = {
  sub: string;
  role: "STUDENT" | "NGO_ADMIN" | "PLATFORM_ADMIN";
  email: string;
};

export const hashPassword = async (plainPassword: string): Promise<string> => {
  return bcrypt.hash(plainPassword, 12);
};

export const verifyPassword = async (plainPassword: string, hash: string): Promise<boolean> => {
  return bcrypt.compare(plainPassword, hash);
};

export const generateSixDigitCode = (): string => {
  return `${crypto.randomInt(100000, 1000000)}`;
};

export const hashToken = (token: string): string => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

export const generateRandomToken = (): string => {
  return crypto.randomBytes(48).toString("hex");
};

export const signAccessToken = (payload: AuthTokenPayload): string => {
  return jwt.sign(payload, env.ACCESS_TOKEN_SECRET, {
    expiresIn: env.ACCESS_TOKEN_EXPIRES_IN as SignOptions["expiresIn"]
  });
};

export const signRefreshToken = (payload: AuthTokenPayload): string => {
  return jwt.sign(payload, env.REFRESH_TOKEN_SECRET, {
    expiresIn: env.REFRESH_TOKEN_EXPIRES_IN as SignOptions["expiresIn"]
  });
};

export const verifyRefreshToken = (token: string): AuthTokenPayload => {
  return jwt.verify(token, env.REFRESH_TOKEN_SECRET) as AuthTokenPayload;
};

export const verifyAccessToken = (token: string): AuthTokenPayload => {
  return jwt.verify(token, env.ACCESS_TOKEN_SECRET) as AuthTokenPayload;
};

export { passwordMeetsPolicy };

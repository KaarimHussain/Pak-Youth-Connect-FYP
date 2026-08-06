import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";
import { passwordMeetsPolicy } from "./password-policy.js";
export const hashPassword = async (plainPassword) => {
    return bcrypt.hash(plainPassword, 12);
};
export const verifyPassword = async (plainPassword, hash) => {
    return bcrypt.compare(plainPassword, hash);
};
export const generateSixDigitCode = () => {
    return `${crypto.randomInt(100000, 1000000)}`;
};
export const hashToken = (token) => {
    return crypto.createHash("sha256").update(token).digest("hex");
};
export const generateRandomToken = () => {
    return crypto.randomBytes(48).toString("hex");
};
export const signAccessToken = (payload) => {
    return jwt.sign(payload, env.ACCESS_TOKEN_SECRET, {
        expiresIn: env.ACCESS_TOKEN_EXPIRES_IN
    });
};
export const signRefreshToken = (payload) => {
    return jwt.sign(payload, env.REFRESH_TOKEN_SECRET, {
        expiresIn: env.REFRESH_TOKEN_EXPIRES_IN
    });
};
export const verifyRefreshToken = (token) => {
    return jwt.verify(token, env.REFRESH_TOKEN_SECRET);
};
export const verifyAccessToken = (token) => {
    return jwt.verify(token, env.ACCESS_TOKEN_SECRET);
};
export { passwordMeetsPolicy };

import { AuthService } from "./auth.service.js";
const authService = new AuthService();
const getClientIp = (req) => {
    const forwarded = req.headers["x-forwarded-for"];
    if (typeof forwarded === "string" && forwarded.length > 0) {
        return forwarded.split(",")[0]?.trim();
    }
    return req.ip;
};
export const registerStudent = async (req, res) => {
    await authService.registerStudent(req.body);
    res.status(201).json({
        success: true,
        message: "Registration submitted. Please verify your email with the 6-digit code.",
        data: null
    });
};
export const verifyStudentEmail = async (req, res) => {
    await authService.verifyStudentEmail(req.body.email, req.body.code);
    res.status(200).json({
        success: true,
        message: "Email verified successfully.",
        data: null
    });
};
export const resendStudentVerificationCode = async (req, res) => {
    await authService.resendStudentVerificationCode(req.body.email);
    res.status(200).json({
        success: true,
        message: "If the account exists and is unverified, a new code has been sent.",
        data: null
    });
};
export const login = async (req, res) => {
    const result = await authService.login(req.body, req.headers["user-agent"], getClientIp(req));
    res.status(200).json({
        success: true,
        data: result
    });
};
export const refreshToken = async (req, res) => {
    const tokens = await authService.refreshAuthToken(req.body.refreshToken, req.headers["user-agent"], getClientIp(req));
    res.status(200).json({
        success: true,
        data: tokens
    });
};
export const logout = async (req, res) => {
    await authService.logout(req.body.refreshToken);
    res.status(200).json({
        success: true,
        message: "Logged out successfully.",
        data: null
    });
};
export const forgotPassword = async (req, res) => {
    await authService.forgotPassword(req.body.email);
    res.status(200).json({
        success: true,
        message: "If the account exists, a password reset link has been sent.",
        data: null
    });
};
export const resetPassword = async (req, res) => {
    await authService.resetPassword(req.body.token, req.body.newPassword);
    res.status(200).json({
        success: true,
        message: "Password reset successfully.",
        data: null
    });
};

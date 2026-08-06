import { describe, expect, it } from "vitest";
import { passwordMeetsPolicy } from "./password-policy.js";
describe("passwordMeetsPolicy", () => {
    it("accepts a valid password", () => {
        expect(passwordMeetsPolicy("Strong@123")).toBe(true);
    });
    it("rejects weak passwords", () => {
        expect(passwordMeetsPolicy("weakpass")).toBe(false);
        expect(passwordMeetsPolicy("NoSpecial123")).toBe(false);
        expect(passwordMeetsPolicy("noupper@123")).toBe(false);
    });
});

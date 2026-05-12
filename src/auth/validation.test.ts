import { describe, expect, it } from "vitest";
import { emailHelpText, isNonEmpty, isStrongPassword, isValidEmail, passwordHelpText } from "./validation";

describe("validation helpers", () => {
  it("validates required text", () => {
    expect(isNonEmpty("Maria")).toBe(true);
    expect(isNonEmpty("   ")).toBe(false);
  });

  it("validates email format", () => {
    expect(isValidEmail("maria@example.com")).toBe(true);
    expect(isValidEmail("maria")).toBe(false);
    expect(emailHelpText("maria")).toBe("Enter a valid email address.");
  });

  it("requires strong passwords", () => {
    expect(isStrongPassword("short")).toBe(false);
    expect(isStrongPassword("longpassword")).toBe(false);
    expect(isStrongPassword("Longpassword")).toBe(false);
    expect(isStrongPassword("Longpassword1")).toBe(true);
    expect(passwordHelpText("weak")).toContain("8 characters");
  });
});

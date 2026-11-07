import { describe, expect, it } from "vitest";

import {
  changePasswordSchema,
  emailSchema,
  passwordSchema,
  signupProfileSchema,
  signinCredentialsSchema,
  resetPasswordSchema,
} from "./auth";

describe("emailSchema", () => {
  it("accepts a valid email and normalizes it", () => {
    expect(emailSchema.parse({ email: "  USER@Example.COM  " })).toEqual({
      email: "user@example.com",
    });
  });

  it("rejects an invalid email", () => {
    expect(emailSchema.safeParse({ email: "not-an-email" }).success).toBe(
      false,
    );
  });
});

describe("passwordSchema", () => {
  it("accepts a password at the minimum length", () => {
    expect(passwordSchema.safeParse({ password: "12345678" }).success).toBe(
      true,
    );
  });

  it("rejects passwords that are too short", () => {
    expect(passwordSchema.safeParse({ password: "short" }).success).toBe(false);
  });

  it("rejects passwords longer than 128 characters", () => {
    expect(
      passwordSchema.safeParse({ password: "a".repeat(129) }).success,
    ).toBe(false);
  });
});

describe("signupProfileSchema", () => {
  it("accepts names and trims surrounding whitespace", () => {
    expect(
      signupProfileSchema.parse({
        firstName: "  Ada ",
        lastName: " Lovelace  ",
      }),
    ).toEqual({
      firstName: "Ada",
      lastName: "Lovelace",
    });
  });

  it("rejects an empty first name", () => {
    expect(
      signupProfileSchema.safeParse({
        firstName: "  ",
        lastName: "Lovelace",
      }).success,
    ).toBe(false);
  });

  it("rejects names longer than 50 characters", () => {
    expect(
      signupProfileSchema.safeParse({
        firstName: "A".repeat(51),
        lastName: "Lovelace",
      }).success,
    ).toBe(false);
  });
});

describe("signinCredentialsSchema", () => {
  it("accepts valid credentials and normalizes the email", () => {
    expect(
      signinCredentialsSchema.parse({
        email: "  USER@Example.COM  ",
        password: "valid-password",
      }),
    ).toEqual({
      email: "user@example.com",
      password: "valid-password",
      rememberMe: true,
    });
  });

  it("rejects an invalid email", () => {
    expect(
      signinCredentialsSchema.safeParse({
        email: "not-an-email",
        password: "valid-password",
      }).success,
    ).toBe(false);
  });

  it("rejects an empty password", () => {
    expect(
      signinCredentialsSchema.safeParse({
        email: "user@example.com",
        password: "",
      }).success,
    ).toBe(false);
  });

  it("allows remember me to be disabled", () => {
    expect(
      signinCredentialsSchema.parse({
        email: "user@example.com",
        password: "valid-password",
        rememberMe: false,
      }).rememberMe,
    ).toBe(false);
  });
});

describe("resetPasswordSchema", () => {
  it("accepts matching valid passwords", () => {
    expect(
      resetPasswordSchema.safeParse({
        password: "valid-password",
        confirmPassword: "valid-password",
      }).success,
    ).toBe(true);
  });

  it("rejects passwords that do not match", () => {
    const result = resetPasswordSchema.safeParse({
      password: "valid-password",
      confirmPassword: "different-password",
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues[0].path).toEqual(["confirmPassword"]);
    }
  });

  it("rejects an empty confirmation", () => {
    expect(
      resetPasswordSchema.safeParse({
        password: "valid-password",
        confirmPassword: "",
      }).success,
    ).toBe(false);
  });

  it("rejects an empty password", () => {
    expect(
      resetPasswordSchema.safeParse({
        password: "",
        confirmPassword: "valid-password",
      }).success,
    ).toBe(false);
  });

  it("rejects passwords shorter than 8 characters", () => {
    expect(
      resetPasswordSchema.safeParse({
        password: "short",
        confirmPassword: "short",
      }).success,
    ).toBe(false);
  });

  it("accepts a password at the maximum length", () => {
    const password = "a".repeat(128);

    expect(
      resetPasswordSchema.safeParse({
        password,
        confirmPassword: password,
      }).success,
    ).toBe(true);
  });

  it("rejects passwords longer than 128 characters", () => {
    const password = "a".repeat(129);

    expect(
      resetPasswordSchema.safeParse({
        password,
        confirmPassword: password,
      }).success,
    ).toBe(false);
  });

  it("preserves whitespace in passwords", () => {
    expect(
      resetPasswordSchema.safeParse({
        password: "  password  ",
        confirmPassword: "  password  ",
      }).success,
    ).toBe(true);
  });
});

describe("changePasswordSchema", () => {
  const validData = {
    currentPassword: "current-password",
    newPassword: "new-password",
    confirmPassword: "new-password",
  };

  it("accepts valid matching passwords", () => {
    expect(changePasswordSchema.safeParse(validData).success).toBe(true);
  });

  it("rejects an empty current password", () => {
    expect(
      changePasswordSchema.safeParse({
        ...validData,
        currentPassword: "",
      }).success,
    ).toBe(false);
  });

  it("rejects a current password longer than 128 characters", () => {
    expect(
      changePasswordSchema.safeParse({
        ...validData,
        currentPassword: "a".repeat(129),
      }).success,
    ).toBe(false);
  });

  it("rejects a new password shorter than 8 characters", () => {
    expect(
      changePasswordSchema.safeParse({
        ...validData,
        newPassword: "short",
        confirmPassword: "short",
      }).success,
    ).toBe(false);
  });

  it("rejects a new password longer than 128 characters", () => {
    const password = "a".repeat(129);

    expect(
      changePasswordSchema.safeParse({
        ...validData,
        newPassword: password,
        confirmPassword: password,
      }).success,
    ).toBe(false);
  });

  it("rejects an empty confirmation", () => {
    expect(
      changePasswordSchema.safeParse({
        ...validData,
        confirmPassword: "",
      }).success,
    ).toBe(false);
  });

  it("rejects mismatched passwords", () => {
    const result = changePasswordSchema.safeParse({
      ...validData,
      confirmPassword: "different-password",
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues[0].path).toEqual(["confirmPassword"]);
    }
  });

  it("preserves whitespace in passwords", () => {
    expect(
      changePasswordSchema.safeParse({
        currentPassword: "  current-password  ",
        newPassword: "  new-password  ",
        confirmPassword: "  new-password  ",
      }).success,
    ).toBe(true);
  });
});

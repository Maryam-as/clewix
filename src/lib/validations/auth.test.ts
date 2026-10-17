import { describe, expect, it } from "vitest";

import {
  emailSchema,
  passwordSchema,
  signupProfileSchema,
  signinCredentialsSchema,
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

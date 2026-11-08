// @vitest-environment node

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { signJWT } from "better-auth/crypto";

const enabled = process.env.EMAIL_VERIFICATION_TEST === "1";
const testEmail = `email-verification-${randomUUID()}@example.com`;
const testPassword = "EmailVerificationTest123!";
const duplicateRegistrationEmail = `duplicate-registration-${randomUUID()}@example.com`;
const verificationEnumerationEmail = `verification-enumeration-${randomUUID()}@example.com`;

describe.skipIf(!enabled)("Better Auth email verification (PostgreSQL)", () => {
  let auth: typeof import("@/lib/auth").auth;
  let prisma: typeof import("@/lib/prisma").prisma;

  beforeAll(async () => {
    const authModule = await import("@/lib/auth");
    const prismaModule = await import("@/lib/prisma");

    auth = authModule.auth;
    prisma = prismaModule.prisma;
  });

  afterAll(async () => {
    if (prisma) {
      for (const email of [
        testEmail,
        duplicateRegistrationEmail,
        verificationEnumerationEmail,
      ]) {
        const user = await prisma.user.findUnique({
          where: { email },
          select: { id: true },
        });

        if (user) {
          await prisma.session.deleteMany({ where: { userId: user.id } });
          await prisma.account.deleteMany({ where: { userId: user.id } });
          await prisma.user.delete({ where: { id: user.id } });
        }
      }

      await prisma.$disconnect();
    }
  });

  async function requestVerification(token: string) {
    return auth.handler(
      new Request(
        `http://localhost/api/auth/verify-email?token=${encodeURIComponent(token)}`,
        { method: "GET" },
      ),
    );
  }

  async function createVerificationToken(email: string, expiresIn: number) {
    const secret = process.env.BETTER_AUTH_SECRET;
    if (!secret) throw new Error("BETTER_AUTH_SECRET must be configured");

    return signJWT({ email }, secret, expiresIn);
  }

  async function signIn() {
    return auth.handler(
      new Request("http://localhost/api/auth/sign-in/email", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email: testEmail,
          password: testPassword,
        }),
      }),
    );
  }

  it("returns the same response for an existing and nonexistent email", async () => {
    const signupResponse = await auth.handler(
      new Request("http://localhost/api/auth/sign-up/email", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": "192.0.2.62",
        },
        body: JSON.stringify({
          name: "Verification Enumeration Test",
          email: verificationEnumerationEmail,
          password: testPassword,
        }),
      }),
    );

    expect(signupResponse.status).toBeLessThan(300);

    const user = await prisma.user.findUniqueOrThrow({
      where: { email: verificationEnumerationEmail },
    });

    expect(user.emailVerified).toBe(false);

    async function sendVerificationEmail(email: string, ip: string) {
      return auth.handler(
        new Request("http://localhost/api/auth/send-verification-email", {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "x-forwarded-for": ip,
          },
          body: JSON.stringify({ email }),
        }),
      );
    }

    const existingEmailResponse = await sendVerificationEmail(
      verificationEnumerationEmail,
      "192.0.2.61",
    );
    const nonexistentEmailResponse = await sendVerificationEmail(
      `nonexistent-${randomUUID()}@example.com`,
      "192.0.2.63",
    );

    expect(existingEmailResponse.status).toBe(200);
    expect(nonexistentEmailResponse.status).toBe(existingEmailResponse.status);

    await expect(existingEmailResponse.json()).resolves.toEqual(
      await nonexistentEmailResponse.json(),
    );
  });

  it("rejects an invalid verification token", async () => {
    const response = await requestVerification("invalid-token");

    expect(response.status).toBe(401);
    expect((await response.json()).code).toBe("INVALID_TOKEN");
  });

  it("rejects an expired verification token", async () => {
    const token = await createVerificationToken(testEmail, -1);
    const response = await requestVerification(token);

    expect(response.status).toBe(401);
    expect((await response.json()).code).toBe("TOKEN_EXPIRED");
  });

  it("returns a generic response when registering an existing email", async () => {
    async function signUp() {
      return auth.handler(
        new Request("http://localhost/api/auth/sign-up/email", {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "x-forwarded-for": "192.0.2.65",
          },
          body: JSON.stringify({
            name: "Duplicate Registration Test",
            email: duplicateRegistrationEmail,
            password: testPassword,
          }),
        }),
      );
    }

    const firstResponse = await signUp();
    const firstBody = await firstResponse.json();

    expect(firstResponse.status).toBeLessThan(300);

    const duplicateResponse = await signUp();
    const duplicateBody = await duplicateResponse.json();

    expect(duplicateResponse.status).toBe(firstResponse.status);
    expect(Object.keys(duplicateBody).sort()).toEqual(
      Object.keys(firstBody).sort(),
    );
    expect(Object.keys(duplicateBody.user).sort()).toEqual(
      Object.keys(firstBody.user).sort(),
    );
    expect(duplicateBody.user.email).toBe(duplicateRegistrationEmail);

    const users = await prisma.user.findMany({
      where: { email: duplicateRegistrationEmail },
    });

    expect(users).toHaveLength(1);
  });

  it("blocks sign-in before verification and permits it afterward", async () => {
    const signupResponse = await auth.handler(
      new Request("http://localhost/api/auth/sign-up/email", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": "192.0.2.64",
        },
        body: JSON.stringify({
          name: "Email Verification Test",
          email: testEmail,
          password: testPassword,
        }),
      }),
    );

    expect(signupResponse.status).toBeLessThan(300);

    const userBeforeVerification = await prisma.user.findUniqueOrThrow({
      where: { email: testEmail },
    });
    expect(userBeforeVerification.emailVerified).toBe(false);

    const blockedSignIn = await signIn();
    expect(blockedSignIn.status).toBe(403);

    const token = await createVerificationToken(testEmail, 3600);
    const verificationResponse = await requestVerification(token);

    expect(verificationResponse.status).toBe(200);
    expect((await verificationResponse.json()).status).toBe(true);

    const userAfterVerification = await prisma.user.findUniqueOrThrow({
      where: { email: testEmail },
    });
    expect(userAfterVerification.emailVerified).toBe(true);

    const repeatedVerification = await requestVerification(token);
    expect(repeatedVerification.status).toBe(200);
    expect((await repeatedVerification.json()).status).toBe(true);

    const allowedSignIn = await signIn();
    expect(allowedSignIn.status).toBe(200);
  });
});

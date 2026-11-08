// @vitest-environment node

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const enabled = process.env.AUTH_RATE_LIMIT_TEST === "1";

const signInEnumerationEmail = `sign-in-enumeration-${randomUUID()}@example.com`;

const testIps = {
  signIn: "192.0.2.42",
  verification: "192.0.2.43",
  passwordReset: "192.0.2.44",
  signInEnumeration: "192.0.2.45",
};

describe.skipIf(!enabled)("Better Auth rate limiting (PostgreSQL)", () => {
  let auth: typeof import("@/lib/auth").auth;
  let prisma: typeof import("@/lib/prisma").prisma;
  let databaseReady = false;

  beforeAll(async () => {
    const authModule = await import("@/lib/auth");
    const prismaModule = await import("@/lib/prisma");

    auth = authModule.auth;
    prisma = prismaModule.prisma;

    // Clear rate-limit entries for the endpoints covered by this suite.
    await prisma.rateLimit.deleteMany({
      where: {
        OR: [
          { key: { contains: `${testIps.signIn}|/sign-in/email` } },
          {
            key: {
              contains: `${testIps.verification}|/send-verification-email`,
            },
          },
          {
            key: {
              contains: `${testIps.passwordReset}|/request-password-reset`,
            },
          },
          {
            key: {
              contains: `${testIps.signInEnumeration}|/sign-in/email`,
            },
          },
        ],
      },
    });

    databaseReady = true;
  });

  afterAll(async () => {
    if (prisma) {
      try {
        if (databaseReady) {
          await prisma.rateLimit.deleteMany({
            where: {
              OR: [
                { key: { contains: `${testIps.signIn}|/sign-in/email` } },
                {
                  key: {
                    contains: `${testIps.verification}|/send-verification-email`,
                  },
                },
                {
                  key: {
                    contains: `${testIps.passwordReset}|/request-password-reset`,
                  },
                },
                {
                  key: {
                    contains: `${testIps.signInEnumeration}|/sign-in/email`,
                  },
                },
              ],
            },
          });
        }
      } finally {
        const user = await prisma.user.findUnique({
          where: { email: signInEnumerationEmail },
          select: { id: true },
        });

        if (user) {
          await prisma.session.deleteMany({ where: { userId: user.id } });
          await prisma.account.deleteMany({ where: { userId: user.id } });
          await prisma.user.delete({ where: { id: user.id } });
        }

        await prisma.$disconnect();
      }
    }
  });

  it("returns the same response for an existing and nonexistent email", async () => {
    const password = "SignInEnumerationTest123!";

    const signupResponse = await auth.handler(
      new Request("http://localhost/api/auth/sign-up/email", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: "Sign In Enumeration Test",
          email: signInEnumerationEmail,
          password,
        }),
      }),
    );

    expect(signupResponse.status).toBeLessThan(300);

    await prisma.user.update({
      where: { email: signInEnumerationEmail },
      data: { emailVerified: true },
    });

    async function signIn(email: string) {
      return auth.handler(
        new Request("http://localhost/api/auth/sign-in/email", {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "x-forwarded-for": testIps.signInEnumeration,
          },
          body: JSON.stringify({
            email,
            password: "IncorrectPassword123!",
          }),
        }),
      );
    }

    const existingEmailResponse = await signIn(signInEnumerationEmail);
    const nonexistentEmailResponse = await signIn(
      `nonexistent-${randomUUID()}@example.com`,
    );

    expect(existingEmailResponse.status).toBe(401);
    expect(nonexistentEmailResponse.status).toBe(existingEmailResponse.status);

    await expect(existingEmailResponse.json()).resolves.toEqual(
      await nonexistentEmailResponse.json(),
    );
  });

  it("blocks the fourth rapid email sign-in request", async () => {
    const sendRequest = () =>
      auth.handler(
        new Request("http://localhost/api/auth/sign-in/email", {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "x-forwarded-for": testIps.signIn,
          },
          body: JSON.stringify({
            email: "rate-limit-test@example.com",
            password: "InvalidTestPassword123!",
          }),
        }),
      );

    for (let attempt = 1; attempt <= 3; attempt++) {
      const response = await sendRequest();
      expect(response.status).toBe(401);
    }

    const blockedResponse = await sendRequest();
    expect(blockedResponse.status).toBe(429);
  });

  it("blocks the fourth rapid verification-email request", async () => {
    const sendRequest = () =>
      auth.handler(
        new Request("http://localhost/api/auth/send-verification-email", {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "x-forwarded-for": testIps.verification,
          },
          body: JSON.stringify({
            email: "verification-rate-limit-test@example.com",
          }),
        }),
      );

    for (let attempt = 1; attempt <= 3; attempt++) {
      const response = await sendRequest();
      expect(response.status).toBe(200);
      await expect(response.json()).resolves.toEqual({ status: true });
    }

    const blockedResponse = await sendRequest();
    expect(blockedResponse.status).toBe(429);
  });

  it("blocks the fourth rapid password-reset request", async () => {
    const sendRequest = () =>
      auth.handler(
        new Request("http://localhost/api/auth/request-password-reset", {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "x-forwarded-for": testIps.passwordReset,
          },
          body: JSON.stringify({
            email: "password-reset-rate-limit-test@example.com",
            redirectTo: "/reset-password",
          }),
        }),
      );

    for (let attempt = 1; attempt <= 3; attempt++) {
      const response = await sendRequest();
      expect(response.status).toBe(200);
      await expect(response.json()).resolves.toEqual({
        status: true,
        message:
          "If this email exists in our system, check your email for the reset link",
      });
    }

    const blockedResponse = await sendRequest();
    expect(blockedResponse.status).toBe(429);
  });
});

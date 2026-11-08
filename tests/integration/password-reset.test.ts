// @vitest-environment node

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const enabled = process.env.PASSWORD_RESET_TEST === "1";

const testEmails: string[] = [];

function createTestEmail() {
  const email = `password-reset-${randomUUID()}@example.com`;
  testEmails.push(email);
  return email;
}

const testPassword = "PasswordResetTest123!";
const newPassword = "PasswordResetNew123!";

describe.skipIf(!enabled)("Better Auth password reset (PostgreSQL)", () => {
  let auth: typeof import("@/lib/auth").auth;
  let prisma: typeof import("@/lib/prisma").prisma;

  beforeAll(async () => {
    const authModule = await import("@/lib/auth");
    const prismaModule = await import("@/lib/prisma");

    auth = authModule.auth;
    prisma = prismaModule.prisma;
  });

  async function createTestUser(email: string, ip: string) {
    const response = await auth.handler(
      new Request("http://localhost/api/auth/sign-up/email", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": ip,
        },
        body: JSON.stringify({
          name: "Password Reset Test",
          email,
          password: testPassword,
        }),
      }),
    );

    expect(response.status).toBeLessThan(300);

    await prisma.user.update({
      where: { email },
      data: { emailVerified: true },
    });
  }

  async function requestPasswordReset(email: string, ip: string) {
    return auth.handler(
      new Request("http://localhost/api/auth/request-password-reset", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": ip,
        },
        body: JSON.stringify({
          email,
          redirectTo: "/reset-password",
        }),
      }),
    );
  }

  async function getPasswordResetToken(email: string) {
    const user = await prisma.user.findUniqueOrThrow({
      where: { email },
      select: { id: true },
    });

    const verification = await prisma.verification.findFirstOrThrow({
      where: {
        identifier: { startsWith: "reset-password:" },
        value: user.id,
      },
      orderBy: { createdAt: "desc" },
    });

    return verification.identifier.replace("reset-password:", "");
  }

  async function resetPassword(token: string, password: string) {
    return auth.handler(
      new Request("http://localhost/api/auth/reset-password", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          newPassword: password,
          token,
        }),
      }),
    );
  }

  it("returns the same response for an existing and nonexistent email", async () => {
    const existingEmail = createTestEmail();
    const nonexistentEmail = `nonexistent-${randomUUID()}@example.com`;

    await createTestUser(existingEmail, "192.0.2.59");

    const existingEmailResponse = await requestPasswordReset(
      existingEmail,
      "192.0.2.60",
    );
    const nonexistentEmailResponse = await requestPasswordReset(
      nonexistentEmail,
      "192.0.2.60",
    );

    expect(existingEmailResponse.status).toBe(200);
    expect(nonexistentEmailResponse.status).toBe(existingEmailResponse.status);

    await expect(existingEmailResponse.json()).resolves.toEqual(
      await nonexistentEmailResponse.json(),
    );
  });

  it("creates a password reset token", async () => {
    const email = createTestEmail();

    await createTestUser(email, "192.0.2.51");

    const response = await requestPasswordReset(email, "192.0.2.51");

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      status: true,
      message:
        "If this email exists in our system, check your email for the reset link",
    });

    const token = await getPasswordResetToken(email);

    expect(token).toBeTruthy();
  });

  it("resets the password with a valid token", async () => {
    const email = createTestEmail();

    await createTestUser(email, "192.0.2.52");

    const requestResponse = await requestPasswordReset(email, "192.0.2.52");
    expect(requestResponse.status).toBe(200);

    const token = await getPasswordResetToken(email);

    const response = await resetPassword(token, newPassword);

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      status: true,
    });

    const newPasswordSignInResponse = await auth.handler(
      new Request("http://localhost/api/auth/sign-in/email", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": "192.0.2.53",
        },
        body: JSON.stringify({
          email,
          password: newPassword,
        }),
      }),
    );

    expect(newPasswordSignInResponse.status).toBe(200);

    const oldPasswordSignInResponse = await auth.handler(
      new Request("http://localhost/api/auth/sign-in/email", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": "192.0.2.54",
        },
        body: JSON.stringify({
          email,
          password: testPassword,
        }),
      }),
    );

    expect(oldPasswordSignInResponse.status).toBe(401);
  });

  it("revokes existing sessions after a password reset", async () => {
    const email = createTestEmail();

    await createTestUser(email, "192.0.2.57");

    const signInResponse = await auth.handler(
      new Request("http://localhost/api/auth/sign-in/email", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": "192.0.2.58",
        },
        body: JSON.stringify({
          email,
          password: testPassword,
        }),
      }),
    );

    expect(signInResponse.status).toBe(200);

    const user = await prisma.user.findUniqueOrThrow({
      where: { email },
      select: { id: true },
    });

    const sessionsBeforeReset = await prisma.session.count({
      where: { userId: user.id },
    });

    expect(sessionsBeforeReset).toBeGreaterThan(0);

    const requestResponse = await requestPasswordReset(email, "192.0.2.57");
    expect(requestResponse.status).toBe(200);

    const token = await getPasswordResetToken(email);
    const resetResponse = await resetPassword(token, newPassword);

    expect(resetResponse.status).toBe(200);
    await expect(resetResponse.json()).resolves.toMatchObject({
      status: true,
    });

    const sessionsAfterReset = await prisma.session.count({
      where: { userId: user.id },
    });

    expect(sessionsAfterReset).toBe(0);
  });

  it("rejects a previously used password reset token", async () => {
    const email = createTestEmail();

    await createTestUser(email, "192.0.2.55");

    const requestResponse = await requestPasswordReset(email, "192.0.2.55");
    expect(requestResponse.status).toBe(200);

    const token = await getPasswordResetToken(email);

    const firstResponse = await resetPassword(token, newPassword);

    expect(firstResponse.status).toBe(200);
    await expect(firstResponse.json()).resolves.toMatchObject({
      status: true,
    });

    const secondResponse = await resetPassword(token, newPassword);

    expect(secondResponse.status).toBe(400);
    await expect(secondResponse.json()).resolves.toMatchObject({
      code: "INVALID_TOKEN",
    });
  });

  it("rejects an invalid password reset token", async () => {
    const response = await resetPassword("invalid-reset-token", newPassword);

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toMatchObject({
      code: "INVALID_TOKEN",
    });
  });

  it("rejects an expired password reset token", async () => {
    const email = createTestEmail();

    await createTestUser(email, "192.0.2.56");

    const requestResponse = await requestPasswordReset(email, "192.0.2.56");
    expect(requestResponse.status).toBe(200);

    const user = await prisma.user.findUniqueOrThrow({
      where: { email },
      select: { id: true },
    });

    const verification = await prisma.verification.findFirstOrThrow({
      where: {
        identifier: { startsWith: "reset-password:" },
        value: user.id,
      },
      orderBy: { createdAt: "desc" },
    });

    await prisma.verification.update({
      where: { id: verification.id },
      data: { expiresAt: new Date(Date.now() - 60_000) },
    });

    const token = verification.identifier.replace("reset-password:", "");
    const response = await resetPassword(token, newPassword);

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toMatchObject({
      code: "INVALID_TOKEN",
    });
  });

  afterAll(async () => {
    if (!prisma) return;

    try {
      for (const email of testEmails) {
        const user = await prisma.user.findUnique({
          where: { email },
          select: { id: true },
        });

        if (!user) continue;

        await prisma.verification.deleteMany({
          where: { value: user.id },
        });
        await prisma.session.deleteMany({
          where: { userId: user.id },
        });
        await prisma.account.deleteMany({
          where: { userId: user.id },
        });
        await prisma.user.delete({
          where: { id: user.id },
        });
      }
    } finally {
      await prisma.$disconnect();
    }
  });
});

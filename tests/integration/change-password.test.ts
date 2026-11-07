// @vitest-environment node

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const enabled = process.env.CHANGE_PASSWORD_TEST === "1";

const testEmails: string[] = [];

function createTestEmail() {
  const email = `change-password-${randomUUID()}@example.com`;
  testEmails.push(email);
  return email;
}

const testPassword = "ChangePasswordTest123!";
const newPassword = "ChangePasswordNew123!";

describe.skipIf(!enabled)("Better Auth change password (PostgreSQL)", () => {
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
          name: "Change Password Test",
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

  function getCookieHeader(response: Response) {
    return response.headers
      .getSetCookie()
      .map((cookie) => cookie.split(";")[0])
      .join("; ");
  }

  async function signIn(email: string, password: string, ip: string) {
    const response = await auth.handler(
      new Request("http://localhost/api/auth/sign-in/email", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": ip,
        },
        body: JSON.stringify({ email, password }),
      }),
    );

    return {
      response,
      cookie: getCookieHeader(response),
    };
  }

  async function changePassword(
    cookie: string,
    currentPassword: string,
    password: string,
    ip: string,
  ) {
    return auth.handler(
      new Request("http://localhost/api/auth/change-password", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie,
          "x-forwarded-for": ip,
        },
        body: JSON.stringify({
          currentPassword,
          newPassword: password,
          revokeOtherSessions: true,
        }),
      }),
    );
  }

  async function getSession(cookie: string) {
    const response = await auth.handler(
      new Request("http://localhost/api/auth/get-session", {
        headers: { cookie },
      }),
    );

    return response.json();
  }

  it("changes the password and allows sign-in with the new password", async () => {
    const email = createTestEmail();

    await createTestUser(email, "192.0.2.61");

    const { response: changeResponse, cookie } = await signIn(
      email,
      testPassword,
      "192.0.2.62",
    );

    expect(changeResponse.status).toBe(200);

    const response = await changePassword(
      cookie,
      testPassword,
      newPassword,
      "192.0.2.71",
    );

    expect(response.status).toBe(200);

    const newPasswordSignIn = await signIn(email, newPassword, "192.0.2.63");

    expect(newPasswordSignIn.response.status).toBe(200);

    const oldPasswordSignIn = await signIn(email, testPassword, "192.0.2.64");

    expect(oldPasswordSignIn.response.status).toBe(401);
  });

  it("rejects an incorrect current password without changing the password or invalidating the session", async () => {
    const email = createTestEmail();

    await createTestUser(email, "192.0.2.65");

    const { response: signInResponse, cookie } = await signIn(
      email,
      testPassword,
      "192.0.2.66",
    );

    expect(signInResponse.status).toBe(200);

    const response = await changePassword(
      cookie,
      "IncorrectCurrentPassword123!",
      newPassword,
      "192.0.2.72",
    );

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toMatchObject({
      code: "INVALID_PASSWORD",
    });

    await expect(getSession(cookie)).resolves.toMatchObject({
      user: { email },
    });

    const oldPasswordSignIn = await signIn(email, testPassword, "192.0.2.67");

    expect(oldPasswordSignIn.response.status).toBe(200);
  });

  it("rejects an unauthenticated password change request", async () => {
    const response = await changePassword(
      "",
      testPassword,
      newPassword,
      "192.0.2.73",
    );

    expect(response.status).toBe(401);
  });

  it("revokes other sessions and keeps the user signed in with a replacement session", async () => {
    const email = createTestEmail();

    await createTestUser(email, "192.0.2.68");

    const firstSignIn = await signIn(email, testPassword, "192.0.2.69");

    const secondSignIn = await signIn(email, testPassword, "192.0.2.70");

    expect(firstSignIn.response.status).toBe(200);
    expect(secondSignIn.response.status).toBe(200);

    const user = await prisma.user.findUniqueOrThrow({
      where: { email },
      select: { id: true },
    });

    const sessionsBeforeChange = await prisma.session.count({
      where: { userId: user.id },
    });

    expect(sessionsBeforeChange).toBeGreaterThanOrEqual(2);

    const response = await changePassword(
      firstSignIn.cookie,
      testPassword,
      newPassword,
      "192.0.2.74",
    );

    expect(response.status).toBe(200);

    const replacementCookie = getCookieHeader(response);

    expect(replacementCookie).toBeTruthy();

    await expect(getSession(replacementCookie)).resolves.toMatchObject({
      user: { email },
    });

    await expect(getSession(firstSignIn.cookie)).resolves.toBeNull();
    await expect(getSession(secondSignIn.cookie)).resolves.toBeNull();

    const sessionsAfterChange = await prisma.session.count({
      where: { userId: user.id },
    });

    expect(sessionsAfterChange).toBe(1);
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

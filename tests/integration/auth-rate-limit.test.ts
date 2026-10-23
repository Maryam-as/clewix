// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const enabled = process.env.AUTH_RATE_LIMIT_TEST === "1";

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
      where: { key: { contains: "|/sign-in/email" } },
    });

    await prisma.rateLimit.deleteMany({
      where: { key: { contains: "|/send-verification-email" } },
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
                { key: { contains: "|/sign-in/email" } },
                { key: { contains: "|/send-verification-email" } },
              ],
            },
          });
        }
      } finally {
        await prisma.$disconnect();
      }
    }
  });

  it("blocks the fourth rapid email sign-in request", async () => {
    const sendRequest = () =>
      auth.handler(
        new Request("http://localhost/api/auth/sign-in/email", {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "x-forwarded-for": "192.0.2.42",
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
            "x-forwarded-for": "192.0.2.43",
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
});

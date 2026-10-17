import { afterAll, beforeAll, describe, expect, it } from "vitest";

const enabled = process.env.AUTH_RATE_LIMIT_TEST === "1";

describe.skipIf(!enabled)("Better Auth rate limiting (PostgreSQL)", () => {
  let auth: typeof import("@/lib/auth").auth;
  let prisma: typeof import("@/lib/prisma").prisma;

  beforeAll(async () => {
    const authModule = await import("@/lib/auth");
    const prismaModule = await import("@/lib/prisma");

    auth = authModule.auth;
    prisma = prismaModule.prisma;

    // Clear only sign-in rate-limit entries before the test.
    await prisma.rateLimit.deleteMany({
      where: { key: { contains: "|/sign-in/email" } },
    });
  });

  afterAll(async () => {
    if (prisma) {
      await prisma.rateLimit.deleteMany({
        where: { key: { contains: "|/sign-in/email" } },
      });
      await prisma.$disconnect();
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
});

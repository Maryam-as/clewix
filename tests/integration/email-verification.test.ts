import { afterAll, beforeAll, describe, expect, it } from "vitest";

const enabled = process.env.EMAIL_VERIFICATION_TEST === "1";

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
      await prisma.$disconnect();
    }
  });

  it("rejects an invalid verification token", async () => {
    const response = await auth.handler(
      new Request(
        "http://localhost/api/auth/verify-email?token=invalid-token",
        { method: "GET" },
      ),
    );

    expect(response.status).toBe(401);

    const body = await response.json();
    expect(body.code).toBe("INVALID_TOKEN");
  });
});

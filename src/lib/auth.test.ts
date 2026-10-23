import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { betterAuth, sendVerificationEmail, waitUntil, getConfig } = vi.hoisted(
  () => {
    let config: unknown;

    return {
      betterAuth: vi.fn((options: unknown) => {
        config = options;
        return options;
      }),
      sendVerificationEmail: vi.fn(),
      waitUntil: vi.fn(),
      getConfig: () => config,
    };
  },
);

vi.mock("better-auth/minimal", () => ({ betterAuth }));

vi.mock("better-auth/adapters/prisma", () => ({
  prismaAdapter: vi.fn(() => ({})),
}));

vi.mock("@vercel/functions", () => ({ waitUntil }));

vi.mock("./prisma", () => ({ prisma: {} }));

vi.mock("./email", () => ({
  sendVerificationEmail,
}));

// Importing the module executes betterAuth and captures its configuration.
import "./auth";

describe("email verification delivery", () => {
  let consoleError: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.clearAllMocks();
    consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("schedules verification email delivery through waitUntil", async () => {
    let scheduledPromise: Promise<unknown> | undefined;

    waitUntil.mockImplementation((promise: Promise<unknown>) => {
      scheduledPromise = promise;
    });

    sendVerificationEmail.mockResolvedValue(undefined);

    const config = getConfig() as {
      emailVerification: {
        sendVerificationEmail: (input: {
          user: { email: string };
          url: string;
        }) => Promise<void>;
      };
    };

    await config.emailVerification.sendVerificationEmail({
      user: { email: "user@example.com" },
      url: "https://example.com/verify?token=test-token",
    });

    expect(sendVerificationEmail).toHaveBeenCalledWith(
      "user@example.com",
      "https://example.com/verify?token=test-token",
    );

    expect(waitUntil).toHaveBeenCalledOnce();
    expect(scheduledPromise).toBeDefined();

    await scheduledPromise;
  });

  it("logs a fixed message without exposing email delivery errors", async () => {
    const sensitiveError = new Error("provider secret and token=test-token");

    sendVerificationEmail.mockRejectedValue(sensitiveError);

    const config = getConfig() as {
      emailVerification: {
        sendVerificationEmail: (input: {
          user: { email: string };
          url: string;
        }) => Promise<void>;
      };
    };

    await config.emailVerification.sendVerificationEmail({
      user: { email: "user@example.com" },
      url: "https://example.com/verify?token=test-token",
    });

    expect(waitUntil).toHaveBeenCalledOnce();

    const scheduledPromise = waitUntil.mock.calls[0][0] as Promise<unknown>;
    await scheduledPromise;

    expect(consoleError).toHaveBeenCalledWith(
      "Failed to send verification email",
    );

    expect(consoleError).not.toHaveBeenCalledWith(sensitiveError);

    expect(consoleError).not.toHaveBeenCalledWith(
      expect.stringContaining("test-token"),
    );
  });
});

import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";

const { send } = vi.hoisted(() => ({
  send: vi.fn(),
}));

vi.mock("resend", () => ({
  Resend: class {
    emails = { send };
  },
}));

import { sendVerificationEmail, sendPasswordResetEmail } from "./email";

describe("sendVerificationEmail", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("NODE_ENV", "test");
    vi.stubEnv("RESEND_API_KEY", "test-api-key");
    vi.stubEnv("RESEND_FROM_EMAIL", "Clewix <noreply@example.com>");
  });

  afterEach(() => vi.unstubAllEnvs());

  it("rejects when the API key is missing", async () => {
    vi.stubEnv("RESEND_API_KEY", "");

    await expect(
      sendVerificationEmail("user@example.com", "https://example.com/verify"),
    ).rejects.toThrow("RESEND_API_KEY is not configured");

    expect(send).not.toHaveBeenCalled();
  });

  it("requires a configured sender in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("RESEND_FROM_EMAIL", "");

    await expect(
      sendVerificationEmail("user@example.com", "https://example.com/verify"),
    ).rejects.toThrow("RESEND_FROM_EMAIL is required in production");

    expect(send).not.toHaveBeenCalled();
  });

  it("sends a verification email with an HTML-escaped URL", async () => {
    send.mockResolvedValue({ data: { id: "email-id" }, error: null });

    const url = 'https://example.com/verify?next="home"&other=<test>';

    await sendVerificationEmail("user@example.com", url);

    expect(send).toHaveBeenCalledWith({
      from: "Clewix <noreply@example.com>",
      to: "user@example.com",
      subject: "Verify your Clewix email address",
      html: expect.stringContaining(
        'href="https://example.com/verify?next=&quot;home&quot;&amp;other=&lt;test&gt;"',
      ),
    });
  });

  it("throws a generic error when Resend reports a failure", async () => {
    send.mockResolvedValue({
      data: null,
      error: { message: "sensitive provider details" },
    });

    await expect(
      sendVerificationEmail(
        "user@example.com",
        "https://example.com/verify?token=secret-token",
      ),
    ).rejects.toThrow("Failed to send verification email");
  });
});

describe("sendPasswordResetEmail", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("NODE_ENV", "test");
    vi.stubEnv("RESEND_API_KEY", "test-api-key");
    vi.stubEnv("RESEND_FROM_EMAIL", "Clewix <noreply@example.com>");
  });

  afterEach(() => vi.unstubAllEnvs());

  it("rejects when the API key is missing", async () => {
    vi.stubEnv("RESEND_API_KEY", "");

    await expect(
      sendPasswordResetEmail("user@example.com", "https://example.com/reset"),
    ).rejects.toThrow("RESEND_API_KEY is not configured");

    expect(send).not.toHaveBeenCalled();
  });

  it("requires a configured sender in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("RESEND_FROM_EMAIL", "");

    await expect(
      sendPasswordResetEmail("user@example.com", "https://example.com/reset"),
    ).rejects.toThrow("RESEND_FROM_EMAIL is required in production");

    expect(send).not.toHaveBeenCalled();
  });

  it("sends a password reset email with an HTML-escaped URL", async () => {
    send.mockResolvedValue({ data: { id: "email-id" }, error: null });

    const url = 'https://example.com/reset?next="home"&other=<test>';

    await sendPasswordResetEmail("user@example.com", url);

    expect(send).toHaveBeenCalledWith({
      from: "Clewix <noreply@example.com>",
      to: "user@example.com",
      subject: "Reset your Clewix password",
      html: expect.stringContaining(
        'href="https://example.com/reset?next=&quot;home&quot;&amp;other=&lt;test&gt;"',
      ),
    });
  });

  it("throws a generic error when Resend reports a failure", async () => {
    send.mockResolvedValue({
      data: null,
      error: { message: "sensitive provider details" },
    });

    await expect(
      sendPasswordResetEmail(
        "user@example.com",
        "https://example.com/reset?token=secret-token",
      ),
    ).rejects.toThrow("Failed to send password reset email");
  });
});

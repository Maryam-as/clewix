import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import ResendVerificationEmail from "./resend-verification-email";

const { sendVerificationEmail } = vi.hoisted(() => ({
  sendVerificationEmail: vi.fn(),
}));

vi.mock("@/lib/auth-client", () => ({
  authClient: {
    sendVerificationEmail,
  },
}));

describe("ResendVerificationEmail", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it("renders the resend verification email button", () => {
    render(<ResendVerificationEmail email="person@example.com" />);

    expect(
      screen.getByRole("button", { name: /resend verification email/i }),
    ).toBeInTheDocument();
  });

  it("sends a verification email with a normalized email and /home callback", async () => {
    const user = userEvent.setup();

    sendVerificationEmail.mockResolvedValue({ error: null });

    render(<ResendVerificationEmail email=" PERSON@Example.COM " />);

    await user.click(
      screen.getByRole("button", { name: /resend verification email/i }),
    );

    expect(sendVerificationEmail).toHaveBeenCalledWith({
      email: "person@example.com",
      callbackURL: "/home",
    });

    expect(await screen.findByRole("status")).toHaveTextContent(
      /verification email request was submitted/i,
    );
  });

  it("shows a generic error when the request returns an error", async () => {
    const user = userEvent.setup();

    sendVerificationEmail.mockResolvedValue({
      error: {
        message: "Internal server error",
        status: 500,
        statusText: "Internal server error",
      },
    });

    render(<ResendVerificationEmail email="person@example.com" />);

    await user.click(
      screen.getByRole("button", { name: /resend verification email/i }),
    );

    const status = await screen.findByRole("status");

    expect(status).toHaveTextContent(
      "We couldn't request a verification email. Please try again later.",
    );
    expect(status).not.toHaveTextContent("Internal server error");
  });

  it("shows a generic error when the request rejects", async () => {
    const user = userEvent.setup();

    sendVerificationEmail.mockRejectedValue(new Error("Network failure"));

    render(<ResendVerificationEmail email="person@example.com" />);

    await user.click(
      screen.getByRole("button", { name: /resend verification email/i }),
    );

    const status = await screen.findByRole("status");

    expect(status).toHaveTextContent(
      "We couldn't request a verification email. Please try again later.",
    );
    expect(status).not.toHaveTextContent("Network failure");
  });

  it("does not send a request for an invalid email", async () => {
    const user = userEvent.setup();

    render(<ResendVerificationEmail email="not-an-email" />);

    await user.click(
      screen.getByRole("button", { name: /resend verification email/i }),
    );

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Please enter a valid email address.",
    );
    expect(sendVerificationEmail).not.toHaveBeenCalled();
  });

  it("disables the button when the disabled prop is true", () => {
    render(<ResendVerificationEmail email="person@example.com" disabled />);

    expect(
      screen.getByRole("button", { name: /resend verification email/i }),
    ).toBeDisabled();
  });
});

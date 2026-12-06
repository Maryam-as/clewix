import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import SocialEmailVerification from "./social-email-verification";

const { sendVerificationEmail } = vi.hoisted(() => ({
  sendVerificationEmail: vi.fn(),
}));

vi.mock("@/lib/auth-client", () => ({
  authClient: {
    sendVerificationEmail,
  },
}));

describe("SocialEmailVerification", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    sendVerificationEmail.mockResolvedValue({ error: null });
  });

  afterEach(() => {
    cleanup();
  });

  it("renders the email verification instructions", () => {
    render(<SocialEmailVerification />);

    expect(
      screen.getByRole("heading", { name: "Verify your email" }),
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        "Your email address must be verified before you can access Clewix.",
      ),
    ).toBeInTheDocument();
  });

  it("renders a link back to sign in", () => {
    render(<SocialEmailVerification />);

    expect(
      screen.getByRole("link", { name: /back to sign in/i }),
    ).toHaveAttribute("href", "/signin");
  });

  it("shows a validation error for an invalid email", async () => {
    const user = userEvent.setup();

    render(<SocialEmailVerification />);

    await user.type(screen.getByLabelText(/email address/i), "not-an-email");
    await user.click(screen.getByRole("button", { name: "Continue" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Enter a valid email address.",
    );

    expect(
      screen.queryByRole("button", { name: /resend verification email/i }),
    ).not.toBeInTheDocument();

    expect(sendVerificationEmail).not.toHaveBeenCalled();
  });

  it("shows the resend action after a valid email is submitted", async () => {
    const user = userEvent.setup();

    render(<SocialEmailVerification />);

    await user.type(
      screen.getByLabelText(/email address/i),
      "person@example.com",
    );
    await user.click(screen.getByRole("button", { name: "Continue" }));

    expect(
      await screen.findByRole("button", {
        name: /resend verification email/i,
      }),
    ).toBeInTheDocument();

    expect(sendVerificationEmail).not.toHaveBeenCalled();
  });

  it("normalizes the email before passing it to the resend component", async () => {
    const user = userEvent.setup();

    render(<SocialEmailVerification />);

    await user.type(
      screen.getByLabelText(/email address/i),
      "  PERSON@Example.COM  ",
    );
    await user.click(screen.getByRole("button", { name: "Continue" }));

    await user.click(
      await screen.findByRole("button", {
        name: /resend verification email/i,
      }),
    );

    expect(sendVerificationEmail).toHaveBeenCalledWith({
      email: "person@example.com",
      callbackURL: "/home",
    });
  });

  it("hides the resend action when the email is edited", async () => {
    const user = userEvent.setup();

    render(<SocialEmailVerification />);

    const emailInput = screen.getByLabelText(/email address/i);

    await user.type(emailInput, "person@example.com");
    await user.click(screen.getByRole("button", { name: "Continue" }));

    expect(
      await screen.findByRole("button", {
        name: /resend verification email/i,
      }),
    ).toBeInTheDocument();

    await user.type(emailInput, "other");

    expect(
      screen.queryByRole("button", {
        name: /resend verification email/i,
      }),
    ).not.toBeInTheDocument();
  });
});

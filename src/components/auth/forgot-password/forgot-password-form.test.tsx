import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import ForgotPasswordForm from "./forgot-password-form";

const { requestPasswordReset } = vi.hoisted(() => ({
  requestPasswordReset: vi.fn(),
}));

vi.mock("@/lib/auth-client", () => ({
  authClient: {
    requestPasswordReset,
  },
}));

describe("ForgotPasswordForm", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it("renders the email field and submit button", () => {
    render(<ForgotPasswordForm />);

    expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Send reset link" }),
    ).toBeInTheDocument();
  });

  it("shows a validation error for an invalid email", async () => {
    const user = userEvent.setup();

    render(<ForgotPasswordForm />);

    await user.type(screen.getByLabelText(/email address/i), "not-an-email");
    await user.click(screen.getByRole("button", { name: "Send reset link" }));

    expect(await screen.findByText(/valid email/i)).toBeInTheDocument();
    expect(requestPasswordReset).not.toHaveBeenCalled();
  });

  it("shows a validation error for an empty email", async () => {
    const user = userEvent.setup();

    render(<ForgotPasswordForm />);

    await user.click(screen.getByRole("button", { name: "Send reset link" }));

    expect(await screen.findByText(/valid email/i)).toBeInTheDocument();
    expect(requestPasswordReset).not.toHaveBeenCalled();
  });

  it("requests a password reset using the normalized email", async () => {
    const user = userEvent.setup();

    requestPasswordReset.mockResolvedValue({ error: null });

    render(<ForgotPasswordForm />);

    await user.type(
      screen.getByLabelText(/email address/i),
      "  PERSON@Example.COM  ",
    );
    await user.click(screen.getByRole("button", { name: "Send reset link" }));

    await waitFor(() => {
      expect(requestPasswordReset).toHaveBeenCalledWith({
        email: "person@example.com",
        redirectTo: "/reset-password",
      });
    });
  });

  it("shows a generic success message after a successful request", async () => {
    const user = userEvent.setup();

    requestPasswordReset.mockResolvedValue({ error: null });

    render(<ForgotPasswordForm />);

    await user.type(
      screen.getByLabelText(/email address/i),
      "person@example.com",
    );
    await user.click(screen.getByRole("button", { name: "Send reset link" }));

    expect(
      await screen.findByRole("heading", { name: "Check your email" }),
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        "If an account exists for that email address, we'll send you a password reset link shortly.",
      ),
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("button", { name: "Send reset link" }),
    ).not.toBeInTheDocument();
  });

  it("shows a generic error when the password reset request fails", async () => {
    const user = userEvent.setup();

    requestPasswordReset.mockResolvedValue({
      error: { message: "Internal server error" },
    });

    render(<ForgotPasswordForm />);

    await user.type(
      screen.getByLabelText(/email address/i),
      "person@example.com",
    );
    await user.click(screen.getByRole("button", { name: "Send reset link" }));

    expect(
      await screen.findByText(
        "We couldn't process your request. Please try again in a moment.",
      ),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Send reset link" }),
    ).toBeInTheDocument();
  });

  it("shows a generic error when the password reset request throws", async () => {
    const user = userEvent.setup();

    requestPasswordReset.mockRejectedValue(new Error("Network error"));

    render(<ForgotPasswordForm />);

    await user.type(
      screen.getByLabelText(/email address/i),
      "person@example.com",
    );
    await user.click(screen.getByRole("button", { name: "Send reset link" }));

    expect(
      await screen.findByText(
        "We couldn't process your request. Please try again in a moment.",
      ),
    ).toBeInTheDocument();
  });
});

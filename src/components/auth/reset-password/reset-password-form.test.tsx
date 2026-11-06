import { afterEach, describe, it, expect, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import ResetPasswordForm from "./reset-password-form";

const { resetPasswordMock } = vi.hoisted(() => ({
  resetPasswordMock: vi.fn(),
}));

vi.mock("@/lib/auth-client", () => ({
  authClient: {
    resetPassword: resetPasswordMock,
  },
}));

describe("ResetPasswordForm", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("renders the reset password form when a token is provided", () => {
    render(<ResetPasswordForm token="valid-token" />);

    expect(
      screen.getByRole("heading", { name: "Reset your password" }),
    ).toBeInTheDocument();

    expect(screen.getByLabelText("New password")).toBeInTheDocument();
    expect(screen.getByLabelText("Confirm new password")).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Reset password" }),
    ).toBeInTheDocument();
  });

  it("shows an invalid-link message when no token is provided", () => {
    render(<ResetPasswordForm />);

    expect(
      screen.getByRole("heading", { name: "Invalid or expired link" }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("link", { name: "Forgot password" }),
    ).toHaveAttribute("href", "/forgot-password");

    expect(
      screen.queryByRole("button", { name: "Reset password" }),
    ).not.toBeInTheDocument();
  });

  it("shows an invalid-link message when the token is invalid", () => {
    render(<ResetPasswordForm token="invalid-token" error="INVALID_TOKEN" />);

    expect(
      screen.getByRole("heading", { name: "Invalid or expired link" }),
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("button", { name: "Reset password" }),
    ).not.toBeInTheDocument();
  });

  it("shows an error when the password is shorter than 8 characters", async () => {
    const user = userEvent.setup();

    render(<ResetPasswordForm token="valid-token" />);

    await user.type(screen.getByLabelText("New password"), "short");
    await user.type(screen.getByLabelText("Confirm new password"), "short");
    await user.click(screen.getByRole("button", { name: "Reset password" }));

    expect(
      await screen.findByText("Password must be at least 8 characters"),
    ).toBeInTheDocument();

    expect(resetPasswordMock).not.toHaveBeenCalled();
  });

  it("shows an error when passwords do not match", async () => {
    const user = userEvent.setup();

    render(<ResetPasswordForm token="valid-token" />);

    await user.type(screen.getByLabelText("New password"), "password123");
    await user.type(
      screen.getByLabelText("Confirm new password"),
      "different123",
    );
    await user.click(screen.getByRole("button", { name: "Reset password" }));

    expect(
      await screen.findByText("Passwords do not match"),
    ).toBeInTheDocument();

    expect(resetPasswordMock).not.toHaveBeenCalled();
  });

  it("resets the password successfully", async () => {
    const user = userEvent.setup();

    resetPasswordMock.mockResolvedValue({
      data: { status: true },
      error: null,
    });

    render(<ResetPasswordForm token="valid-token" />);

    await user.type(screen.getByLabelText("New password"), "newPassword123");
    await user.type(
      screen.getByLabelText("Confirm new password"),
      "newPassword123",
    );

    await user.click(screen.getByRole("button", { name: "Reset password" }));

    expect(resetPasswordMock).toHaveBeenCalledWith({
      newPassword: "newPassword123",
      token: "valid-token",
    });

    expect(
      await screen.findByRole("heading", {
        name: "Password reset successful",
      }),
    ).toBeInTheDocument();

    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute(
      "href",
      "/signin",
    );
  });

  it("shows a generic error when the API returns an error", async () => {
    const user = userEvent.setup();

    resetPasswordMock.mockResolvedValue({
      data: null,
      error: { message: "Invalid token" },
    });

    render(<ResetPasswordForm token="valid-token" />);

    await user.type(screen.getByLabelText("New password"), "newPassword123");
    await user.type(
      screen.getByLabelText("Confirm new password"),
      "newPassword123",
    );
    await user.click(screen.getByRole("button", { name: "Reset password" }));

    expect(
      await screen.findByText(
        "We couldn't reset your password. Please try again or request a new link.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Password reset successful" }),
    ).not.toBeInTheDocument();
  });

  it("shows a generic error when the API returns an unsuccessful status", async () => {
    const user = userEvent.setup();

    resetPasswordMock.mockResolvedValue({
      data: { status: false },
      error: null,
    });

    render(<ResetPasswordForm token="valid-token" />);

    await user.type(screen.getByLabelText("New password"), "newPassword123");
    await user.type(
      screen.getByLabelText("Confirm new password"),
      "newPassword123",
    );
    await user.click(screen.getByRole("button", { name: "Reset password" }));

    expect(
      await screen.findByText(
        "We couldn't reset your password. Please try again or request a new link.",
      ),
    ).toBeInTheDocument();
  });

  it("shows a generic error when the reset request throws", async () => {
    const user = userEvent.setup();

    resetPasswordMock.mockRejectedValue(new Error("Network failure"));

    render(<ResetPasswordForm token="valid-token" />);

    await user.type(screen.getByLabelText("New password"), "newpassword123");
    await user.type(
      screen.getByLabelText("Confirm new password"),
      "newpassword123",
    );
    await user.click(screen.getByRole("button", { name: "Reset password" }));

    expect(
      await screen.findByText(
        "We couldn't reset your password. Please try again or request a new link.",
      ),
    ).toBeInTheDocument();
  });

  it("shows an invalid-link message when the API returns an INVALID_TOKEN error", async () => {
    const user = userEvent.setup();

    resetPasswordMock.mockResolvedValue({
      data: null,
      error: {
        code: "INVALID_TOKEN",
        message: "Invalid token",
      },
    });

    render(<ResetPasswordForm token="expired-token" />);

    await user.type(screen.getByLabelText("New password"), "newPassword123");
    await user.type(
      screen.getByLabelText("Confirm new password"),
      "newPassword123",
    );
    await user.click(screen.getByRole("button", { name: "Reset password" }));

    expect(
      await screen.findByRole("heading", {
        name: "Invalid or expired link",
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("link", { name: "Forgot password" }),
    ).toHaveAttribute("href", "/forgot-password");

    expect(
      screen.queryByText(
        "We couldn't reset your password. Please try again or request a new link.",
      ),
    ).not.toBeInTheDocument();
  });
});

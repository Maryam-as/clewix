import { afterEach, describe, it, expect, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import ChangePasswordForm from "./change-password-form";

const { changePasswordMock } = vi.hoisted(() => ({
  changePasswordMock: vi.fn(),
}));

vi.mock("@/lib/auth-client", () => ({
  authClient: {
    changePassword: changePasswordMock,
  },
}));

describe("ChangePasswordForm", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("renders all password fields and the submit button", () => {
    render(<ChangePasswordForm />);

    expect(screen.getByLabelText("Current password")).toBeInTheDocument();
    expect(screen.getByLabelText("New password")).toBeInTheDocument();
    expect(screen.getByLabelText("Confirm new password")).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Update password" }),
    ).toBeInTheDocument();
  });

  it("shows an error when the current password is empty", async () => {
    const user = userEvent.setup();

    render(<ChangePasswordForm />);

    await user.click(screen.getByRole("button", { name: "Update password" }));

    expect(
      await screen.findByText("Current password is required"),
    ).toBeInTheDocument();

    expect(changePasswordMock).not.toHaveBeenCalled();
  });

  it("rejects a new password shorter than 8 characters", async () => {
    const user = userEvent.setup();

    render(<ChangePasswordForm />);

    await user.type(
      screen.getByLabelText("Current password"),
      "CurrentPassword123",
    );
    await user.type(screen.getByLabelText("New password"), "short");
    await user.type(screen.getByLabelText("Confirm new password"), "short");

    await user.click(screen.getByRole("button", { name: "Update password" }));

    expect(
      await screen.findByText("Password must be at least 8 characters"),
    ).toBeInTheDocument();

    expect(changePasswordMock).not.toHaveBeenCalled();
  });

  it("requires password confirmation", async () => {
    const user = userEvent.setup();

    render(<ChangePasswordForm />);

    await user.type(
      screen.getByLabelText("Current password"),
      "CurrentPassword123",
    );
    await user.type(screen.getByLabelText("New password"), "NewPassword123");

    await user.click(screen.getByRole("button", { name: "Update password" }));

    expect(
      await screen.findByText("Please confirm your password"),
    ).toBeInTheDocument();

    expect(changePasswordMock).not.toHaveBeenCalled();
  });

  it("rejects mismatched new password confirmation", async () => {
    const user = userEvent.setup();

    render(<ChangePasswordForm />);

    await user.type(
      screen.getByLabelText("Current password"),
      "CurrentPassword123",
    );
    await user.type(screen.getByLabelText("New password"), "NewPassword123");
    await user.type(
      screen.getByLabelText("Confirm new password"),
      "DifferentPassword123",
    );

    await user.click(screen.getByRole("button", { name: "Update password" }));

    expect(
      await screen.findByText("Passwords do not match"),
    ).toBeInTheDocument();

    expect(changePasswordMock).not.toHaveBeenCalled();
  });

  it("rejects a new password identical to the current password", async () => {
    const user = userEvent.setup();

    render(<ChangePasswordForm />);

    await user.type(
      screen.getByLabelText("Current password"),
      "CurrentPassword123",
    );
    await user.type(
      screen.getByLabelText("New password"),
      "CurrentPassword123",
    );
    await user.type(
      screen.getByLabelText("Confirm new password"),
      "CurrentPassword123",
    );

    await user.click(screen.getByRole("button", { name: "Update password" }));

    expect(
      await screen.findByText(
        "Your new password must be different from your current password.",
      ),
    ).toBeInTheDocument();

    expect(changePasswordMock).not.toHaveBeenCalled();
  });

  it("updates the password successfully and clears the form", async () => {
    const user = userEvent.setup();

    changePasswordMock.mockResolvedValue({ error: null });

    render(<ChangePasswordForm />);

    await user.type(
      screen.getByLabelText("Current password"),
      "CurrentPassword123",
    );
    await user.type(screen.getByLabelText("New password"), "NewPassword123");
    await user.type(
      screen.getByLabelText("Confirm new password"),
      "NewPassword123",
    );

    await user.click(screen.getByRole("button", { name: "Update password" }));

    expect(changePasswordMock).toHaveBeenCalledWith({
      currentPassword: "CurrentPassword123",
      newPassword: "NewPassword123",
      revokeOtherSessions: true,
    });

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Your password has been updated successfully.",
    );

    expect(screen.getByLabelText("Current password")).toHaveValue("");
    expect(screen.getByLabelText("New password")).toHaveValue("");
    expect(screen.getByLabelText("Confirm new password")).toHaveValue("");
  });

  it("shows an error when the current password is incorrect", async () => {
    const user = userEvent.setup();

    changePasswordMock.mockResolvedValue({
      error: { code: "INVALID_PASSWORD" },
    });

    render(<ChangePasswordForm />);

    await user.type(
      screen.getByLabelText("Current password"),
      "WrongPassword123",
    );
    await user.type(screen.getByLabelText("New password"), "NewPassword123");
    await user.type(
      screen.getByLabelText("Confirm new password"),
      "NewPassword123",
    );

    await user.click(screen.getByRole("button", { name: "Update password" }));

    expect(
      await screen.findByText("Your current password is incorrect."),
    ).toBeInTheDocument();

    expect(screen.getByLabelText("Current password")).toHaveValue(
      "WrongPassword123",
    );
    expect(changePasswordMock).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("shows an error when the session has expired", async () => {
    const user = userEvent.setup();

    changePasswordMock.mockResolvedValue({
      error: { code: "SESSION_EXPIRED" },
    });

    render(<ChangePasswordForm />);

    await user.type(
      screen.getByLabelText("Current password"),
      "CurrentPassword123",
    );
    await user.type(screen.getByLabelText("New password"), "NewPassword123");
    await user.type(
      screen.getByLabelText("Confirm new password"),
      "NewPassword123",
    );

    await user.click(screen.getByRole("button", { name: "Update password" }));

    expect(
      await screen.findByText(
        "Your session has expired. Please sign in again.",
      ),
    ).toBeInTheDocument();
  });

  it("shows an error when the account has no password credential", async () => {
    const user = userEvent.setup();

    changePasswordMock.mockResolvedValue({
      error: { code: "CREDENTIAL_ACCOUNT_NOT_FOUND" },
    });

    render(<ChangePasswordForm />);

    await user.type(
      screen.getByLabelText("Current password"),
      "CurrentPassword123",
    );
    await user.type(screen.getByLabelText("New password"), "NewPassword123");
    await user.type(
      screen.getByLabelText("Confirm new password"),
      "NewPassword123",
    );

    await user.click(screen.getByRole("button", { name: "Update password" }));

    expect(
      await screen.findByText("This account doesn't have a password set."),
    ).toBeInTheDocument();
  });

  it("shows a generic error for an unexpected API error", async () => {
    const user = userEvent.setup();

    changePasswordMock.mockResolvedValue({
      error: { code: "UNKNOWN_ERROR" },
    });

    render(<ChangePasswordForm />);

    await user.type(
      screen.getByLabelText("Current password"),
      "CurrentPassword123",
    );
    await user.type(screen.getByLabelText("New password"), "NewPassword123");
    await user.type(
      screen.getByLabelText("Confirm new password"),
      "NewPassword123",
    );

    await user.click(screen.getByRole("button", { name: "Update password" }));

    expect(
      await screen.findByText(
        "We couldn't update your password. Please try again.",
      ),
    ).toBeInTheDocument();
  });

  it("handles an unexpected exception", async () => {
    const user = userEvent.setup();

    changePasswordMock.mockRejectedValue(new Error("Network failure"));

    render(<ChangePasswordForm />);

    await user.type(
      screen.getByLabelText("Current password"),
      "CurrentPassword123",
    );
    await user.type(screen.getByLabelText("New password"), "NewPassword123");
    await user.type(
      screen.getByLabelText("Confirm new password"),
      "NewPassword123",
    );

    await user.click(screen.getByRole("button", { name: "Update password" }));

    expect(
      await screen.findByText(
        "Something went wrong. Please check your connection and try again.",
      ),
    ).toBeInTheDocument();

    expect(screen.getByLabelText("Current password")).toHaveValue(
      "CurrentPassword123",
    );
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("shows a loading state while submitting", async () => {
    const user = userEvent.setup();

    let resolveChangePassword!: (value: { error: null }) => void;

    changePasswordMock.mockImplementation(
      () =>
        new Promise<{ error: null }>((resolve) => {
          resolveChangePassword = resolve;
        }),
    );

    render(<ChangePasswordForm />);

    await user.type(
      screen.getByLabelText("Current password"),
      "CurrentPassword123",
    );
    await user.type(screen.getByLabelText("New password"), "NewPassword123");
    await user.type(
      screen.getByLabelText("Confirm new password"),
      "NewPassword123",
    );

    await user.click(screen.getByRole("button", { name: "Update password" }));

    expect(screen.getByRole("button", { name: "Updating..." })).toBeDisabled();

    resolveChangePassword({ error: null });

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Your password has been updated successfully.",
    );
  });
});

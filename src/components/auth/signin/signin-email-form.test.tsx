import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import SigninEmailForm from "./signin-email-form";

const { replace, signInEmail, sendVerificationEmail } = vi.hoisted(() => ({
  replace: vi.fn(),
  signInEmail: vi.fn(),
  sendVerificationEmail: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
}));

vi.mock("@/lib/auth-client", () => ({
  authClient: {
    signIn: {
      email: signInEmail,
    },
    sendVerificationEmail,
  },
}));

describe("SigninEmailForm", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    sendVerificationEmail.mockResolvedValue({ error: null });
  });

  afterEach(() => {
    cleanup();
  });

  it("renders a link to the forgot password page", () => {
    render(<SigninEmailForm />);

    const forgotPasswordLink = screen.getByRole("link", {
      name: /forgot password/i,
    });

    expect(forgotPasswordLink).toHaveAttribute("href", "/forgot-password");
  });

  it("shows a validation error for an invalid email", async () => {
    const user = userEvent.setup();

    render(<SigninEmailForm />);

    await user.type(screen.getByLabelText(/work email/i), "not-an-email");
    await user.type(screen.getByLabelText(/^password$/i), "valid-password");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByText(/valid email/i)).toBeInTheDocument();
    expect(signInEmail).not.toHaveBeenCalled();
  });

  it("shows a validation error for an empty password", async () => {
    const user = userEvent.setup();

    render(<SigninEmailForm />);

    await user.type(screen.getByLabelText(/work email/i), "person@example.com");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByText("Password is required")).toBeInTheDocument();
    expect(signInEmail).not.toHaveBeenCalled();
  });

  it("signs in successfully and redirects to /home", async () => {
    const user = userEvent.setup();
    signInEmail.mockResolvedValue({ error: null });

    render(<SigninEmailForm />);

    await user.type(
      screen.getByLabelText(/work email/i),
      "  PERSON@Example.COM  ",
    );
    await user.type(screen.getByLabelText(/^password$/i), "valid-password");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    await waitFor(() => {
      expect(signInEmail).toHaveBeenCalledWith({
        email: "person@example.com",
        password: "valid-password",
        rememberMe: true,
        callbackURL: "/home",
      });

      expect(replace).toHaveBeenCalledWith("/home");
    });
  });

  it("shows an error message for invalid credentials", async () => {
    const user = userEvent.setup();

    signInEmail.mockResolvedValue({
      error: {
        code: "INVALID_EMAIL_OR_PASSWORD",
        message: "Invalid email or password",
        status: 401,
        statusText: "Unauthorized",
      },
    });

    render(<SigninEmailForm />);

    await user.type(screen.getByLabelText(/work email/i), "person@example.com");
    await user.type(screen.getByLabelText(/^password$/i), "wrong-password");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    const alert = await screen.findByRole("alert");

    expect(alert).toHaveTextContent(
      "We couldn't sign you in with those details. Please check your email and password and try again.",
    );
    expect(replace).not.toHaveBeenCalled();
  });

  it("shows a generic message for non-credential authentication errors", async () => {
    const user = userEvent.setup();

    signInEmail.mockResolvedValue({
      error: {
        code: "INTERNAL_SERVER_ERROR",
        message: "Internal server error",
        status: 500,
        statusText: "Internal server error",
      },
    });

    render(<SigninEmailForm />);

    await user.type(screen.getByLabelText(/work email/i), "person@example.com");
    await user.type(screen.getByLabelText(/^password$/i), "valid-password");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    const alert = await screen.findByRole("alert");

    expect(alert).toHaveTextContent(
      "Something went wrong while signing you in. Please try again in a moment.",
    );
    expect(alert).not.toHaveTextContent("Internal server error");
    expect(replace).not.toHaveBeenCalled();
  });

  it("shows a generic message when the sign-in request rejects", async () => {
    const user = userEvent.setup();

    signInEmail.mockRejectedValue(new Error("Network failure"));

    render(<SigninEmailForm />);

    await user.type(screen.getByLabelText(/work email/i), "person@example.com");
    await user.type(screen.getByLabelText(/^password$/i), "valid-password");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    const alert = await screen.findByRole("alert");

    expect(alert).toHaveTextContent(
      "Something went wrong while signing you in. Please try again in a moment.",
    );
    expect(alert).not.toHaveTextContent("Network failure");
    expect(replace).not.toHaveBeenCalled();
  });

  it("passes rememberMe=false when the checkbox is unchecked", async () => {
    const user = userEvent.setup();

    signInEmail.mockResolvedValue({ error: null });

    render(<SigninEmailForm />);

    const rememberMe = screen.getByRole("checkbox", { name: /remember me/i });

    expect(rememberMe).toBeChecked();
    await user.click(rememberMe);
    expect(rememberMe).not.toBeChecked();

    await user.type(screen.getByLabelText(/work email/i), "person@example.com");
    await user.type(screen.getByLabelText(/^password$/i), "valid-password");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    await waitFor(() => {
      expect(signInEmail).toHaveBeenCalledWith({
        email: "person@example.com",
        password: "valid-password",
        rememberMe: false,
        callbackURL: "/home",
      });

      expect(replace).toHaveBeenCalledWith("/home");
    });
  });

  it("shows a loading state and disables the submit button while signing in", async () => {
    const user = userEvent.setup();

    // Keep the request pending until the test resolves it.
    let resolveSignIn!: (value: { error: null }) => void;

    signInEmail.mockImplementation(
      () =>
        new Promise<{ error: null }>((resolve) => {
          resolveSignIn = resolve;
        }),
    );

    render(<SigninEmailForm />);

    await user.type(screen.getByLabelText(/work email/i), "person@example.com");
    await user.type(screen.getByLabelText(/^password$/i), "valid-password");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    // Verify the loading state while the request is pending.
    const submitButton = await screen.findByRole("button", {
      name: "Signing in...",
    });

    expect(submitButton).toBeDisabled();

    // Resolve the request and verify the redirect.
    resolveSignIn({ error: null });

    await waitFor(() => {
      expect(replace).toHaveBeenCalledWith("/home");
    });
  });

  it("clears the authentication error when the user edits the password", async () => {
    const user = userEvent.setup();

    signInEmail.mockResolvedValue({
      error: {
        code: "INVALID_EMAIL_OR_PASSWORD",
        message: "Invalid email or password",
        status: 401,
        statusText: "Unauthorized",
      },
    });

    render(<SigninEmailForm />);

    await user.type(screen.getByLabelText(/work email/i), "person@example.com");

    const passwordInput = screen.getByLabelText(/^password$/i);
    await user.type(passwordInput, "wrong-password");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByRole("alert")).toBeInTheDocument();

    await user.type(passwordInput, "1");

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(signInEmail).toHaveBeenCalledTimes(1);
  });

  it("shows the resend action when the email is not verified", async () => {
    const user = userEvent.setup();

    signInEmail.mockResolvedValue({
      error: {
        code: "EMAIL_NOT_VERIFIED",
        message: "Email not verified",
        status: 403,
        statusText: "Forbidden",
      },
    });

    render(<SigninEmailForm />);

    await user.type(screen.getByLabelText(/work email/i), "person@example.com");
    await user.type(screen.getByLabelText(/^password$/i), "valid-password");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(
      await screen.findByRole("button", {
        name: "Resend verification email",
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByText("Please verify your email address before signing in."),
    ).toBeInTheDocument();
  });

  it("requests a verification email using the normalized email", async () => {
    const user = userEvent.setup();

    signInEmail.mockResolvedValue({
      error: {
        code: "EMAIL_NOT_VERIFIED",
        message: "Email not verified",
        status: 403,
        statusText: "Forbidden",
      },
    });

    render(<SigninEmailForm />);

    await user.type(screen.getByLabelText(/work email/i), "PERSON@Example.COM");
    await user.type(screen.getByLabelText(/^password$/i), "valid-password");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    await user.click(
      await screen.findByRole("button", {
        name: "Resend verification email",
      }),
    );

    await waitFor(() => {
      expect(sendVerificationEmail).toHaveBeenCalledWith({
        email: "person@example.com",
        callbackURL: "/home",
      });
    });

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Your verification email request was submitted. Check your inbox and spam folder.",
    );
  });

  it("shows a safe message when the resend request returns an error", async () => {
    const user = userEvent.setup();

    signInEmail.mockResolvedValue({
      error: {
        code: "EMAIL_NOT_VERIFIED",
        message: "Email not verified",
        status: 403,
        statusText: "Forbidden",
      },
    });

    sendVerificationEmail.mockResolvedValue({
      error: {
        message: "Internal server error",
        status: 500,
      },
    });

    render(<SigninEmailForm />);

    await user.type(screen.getByLabelText(/work email/i), "person@example.com");
    await user.type(screen.getByLabelText(/^password$/i), "valid-password");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    await user.click(
      await screen.findByRole("button", {
        name: "Resend verification email",
      }),
    );

    const status = await screen.findByRole("status");

    expect(status).toHaveTextContent(
      "We couldn't request a verification email. Please try again later.",
    );
    expect(status).not.toHaveTextContent("Internal server error");
  });

  it("shows a safe message when the resend request rejects", async () => {
    const user = userEvent.setup();

    signInEmail.mockResolvedValue({
      error: {
        code: "EMAIL_NOT_VERIFIED",
        message: "Email not verified",
        status: 403,
        statusText: "Forbidden",
      },
    });

    sendVerificationEmail.mockRejectedValue(new Error("Network failure"));

    render(<SigninEmailForm />);

    await user.type(screen.getByLabelText(/work email/i), "person@example.com");
    await user.type(screen.getByLabelText(/^password$/i), "valid-password");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    await user.click(
      await screen.findByRole("button", {
        name: "Resend verification email",
      }),
    );

    const status = await screen.findByRole("status");

    expect(status).toHaveTextContent(
      "We couldn't request a verification email. Please try again later.",
    );
    expect(status).not.toHaveTextContent("Network failure");
  });

  it("disables the resend button while the request is pending", async () => {
    const user = userEvent.setup();

    signInEmail.mockResolvedValue({
      error: {
        code: "EMAIL_NOT_VERIFIED",
        message: "Email not verified",
        status: 403,
        statusText: "Forbidden",
      },
    });

    let resolveResend!: (value: { error: null }) => void;

    sendVerificationEmail.mockImplementation(
      () =>
        new Promise<{ error: null }>((resolve) => {
          resolveResend = resolve;
        }),
    );

    render(<SigninEmailForm />);

    await user.type(screen.getByLabelText(/work email/i), "person@example.com");
    await user.type(screen.getByLabelText(/^password$/i), "valid-password");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    await user.click(
      await screen.findByRole("button", {
        name: "Resend verification email",
      }),
    );

    const resendButton = await screen.findByRole("button", {
      name: "Sending...",
    });

    expect(resendButton).toBeDisabled();
    expect(sendVerificationEmail).toHaveBeenCalledTimes(1);

    resolveResend({ error: null });

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Your verification email request was submitted. Check your inbox and spam folder.",
    );

    expect(sendVerificationEmail).toHaveBeenCalledTimes(1);
  });
});

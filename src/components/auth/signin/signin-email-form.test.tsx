import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import SigninEmailForm from "./signin-email-form";

const { replace, signInEmail } = vi.hoisted(() => ({
  replace: vi.fn(),
  signInEmail: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
}));

vi.mock("@/lib/auth-client", () => ({
  authClient: {
    signIn: {
      email: signInEmail,
    },
  },
}));

describe("SigninEmailForm", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  afterEach(() => {
    cleanup();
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
});

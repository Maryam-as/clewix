import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import SignupFlow from "./signup-flow";

const { replace, signUpEmail } = vi.hoisted(() => ({
  replace: vi.fn(),
  signUpEmail: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
}));

vi.mock("@/lib/auth-client", () => ({
  authClient: {
    signUp: {
      email: signUpEmail,
    },
  },
}));

// Completes the email and password steps using valid input.
async function navigateToProfileStep(user: UserEvent) {
  await user.type(screen.getByLabelText(/work email/i), "person@example.com");
  await user.click(screen.getByRole("button", { name: "Continue" }));

  await user.type(screen.getByLabelText(/^password$/i), "valid-password-123");
  await user.click(screen.getByRole("button", { name: "Continue" }));
}

describe("SignupFlow", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it("shows an error for an invalid email and does not advance", async () => {
    const user = userEvent.setup();

    render(<SignupFlow onChooseAnotherMethod={vi.fn()} />);

    await user.type(screen.getByLabelText(/work email/i), "not-an-email");
    await user.click(screen.getByRole("button", { name: "Continue" }));

    expect(await screen.findByText(/valid email/i)).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /work email/i }),
    ).toBeInTheDocument();
  });

  it("advances to the password step with a valid email", async () => {
    const user = userEvent.setup();

    render(<SignupFlow onChooseAnotherMethod={vi.fn()} />);

    await user.type(screen.getByLabelText(/work email/i), "person@example.com");
    await user.click(screen.getByRole("button", { name: "Continue" }));

    expect(
      await screen.findByRole("heading", { name: /create a password/i }),
    ).toBeInTheDocument();
  });

  it("rejects a password shorter than eight characters", async () => {
    const user = userEvent.setup();

    render(<SignupFlow onChooseAnotherMethod={vi.fn()} />);

    await user.type(screen.getByLabelText(/work email/i), "person@example.com");
    await user.click(screen.getByRole("button", { name: "Continue" }));

    await user.type(screen.getByLabelText(/^password$/i), "short");
    await user.click(screen.getByRole("button", { name: "Continue" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Password must be at least 8 characters",
    );
    expect(
      screen.getByRole("heading", { name: /create a password/i }),
    ).toBeInTheDocument();
  });

  it("advances to the profile step with a valid password", async () => {
    const user = userEvent.setup();

    render(<SignupFlow onChooseAnotherMethod={vi.fn()} />);

    await navigateToProfileStep(user);

    expect(
      await screen.findByRole("heading", { name: /tell us about yourself/i }),
    ).toBeInTheDocument();
  });

  it("submits valid registration data and redirects to the home page on success", async () => {
    const user = userEvent.setup();

    signUpEmail.mockImplementation(async (_data, callbacks) => {
      callbacks.onSuccess();
      return { error: null };
    });

    render(<SignupFlow onChooseAnotherMethod={vi.fn()} />);

    await navigateToProfileStep(user);

    await user.type(screen.getByLabelText(/first name/i), "Ada");
    await user.type(screen.getByLabelText(/last name/i), "Lovelace");
    await user.click(screen.getByRole("button", { name: "Create account" }));

    await waitFor(() => {
      expect(signUpEmail).toHaveBeenCalledWith(
        {
          name: "Ada Lovelace",
          email: "person@example.com",
          password: "valid-password-123",
          callbackURL: "/",
        },
        expect.objectContaining({
          onSuccess: expect.any(Function),
        }),
      );

      expect(replace).toHaveBeenCalledWith("/");
    });
  });

  it("displays an error when registration fails", async () => {
    const user = userEvent.setup();

    signUpEmail.mockResolvedValue({
      error: {
        message: "Internal server error",
        status: 500,
        statusText: "Internal server error",
      },
    });

    render(<SignupFlow onChooseAnotherMethod={vi.fn()} />);

    await navigateToProfileStep(user);

    await user.type(screen.getByLabelText(/first name/i), "Ada");
    await user.type(screen.getByLabelText(/last name/i), "Lovelace");
    await user.click(screen.getByRole("button", { name: "Create account" }));

    expect(signUpEmail).toHaveBeenCalledWith(
      {
        name: "Ada Lovelace",
        email: "person@example.com",
        password: "valid-password-123",
        callbackURL: "/",
      },
      expect.objectContaining({
        onSuccess: expect.any(Function),
      }),
    );

    const alert = await screen.findByRole("alert");

    expect(alert).toHaveTextContent(
      "We couldn't create your account. Please try again.",
    );
    expect(alert).not.toHaveTextContent("Internal server error");
    expect(replace).not.toHaveBeenCalled();
  });

  it("displays an error when the registration request rejects", async () => {
    const user = userEvent.setup();

    signUpEmail.mockRejectedValue(new Error("Network failure"));

    render(<SignupFlow onChooseAnotherMethod={vi.fn()} />);

    await navigateToProfileStep(user);

    await user.type(screen.getByLabelText(/first name/i), "Ada");
    await user.type(screen.getByLabelText(/last name/i), "Lovelace");
    await user.click(screen.getByRole("button", { name: "Create account" }));

    expect(signUpEmail).toHaveBeenCalledWith(
      {
        name: "Ada Lovelace",
        email: "person@example.com",
        password: "valid-password-123",
        callbackURL: "/",
      },
      expect.objectContaining({
        onSuccess: expect.any(Function),
      }),
    );

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(
      "We couldn't create your account. Please try again.",
    );
    expect(alert).not.toHaveTextContent("Network failure");
    expect(replace).not.toHaveBeenCalled();
  });
});

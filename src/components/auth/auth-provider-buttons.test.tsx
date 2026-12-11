import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { usePathname } from "next/navigation";

import AuthProviderButtons from "./auth-provider-buttons";

const { signInSocialMock } = vi.hoisted(() => ({
  signInSocialMock: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  usePathname: vi.fn(),
}));

vi.mock("@/lib/auth-client", () => ({
  authClient: {
    signIn: {
      social: signInSocialMock,
    },
  },
}));

vi.mock("./provider-icons", () => ({
  GoogleIcon: () => <span aria-hidden="true">Google icon</span>,
  MicrosoftIcon: () => <span aria-hidden="true">Microsoft icon</span>,
  GitHubIcon: () => <span aria-hidden="true">GitHub icon</span>,
}));

describe("AuthProviderButtons", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(usePathname).mockReturnValue("/signin");
  });

  afterEach(() => {
    cleanup();
  });

  it("renders all supported social providers", () => {
    render(<AuthProviderButtons socialError={null} />);

    expect(
      screen.getByRole("button", { name: "Continue with Google" }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Continue with Microsoft" }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Continue with GitHub" }),
    ).toBeInTheDocument();
  });

  it.each([
    { provider: "google", label: "Continue with Google" },
    { provider: "microsoft", label: "Continue with Microsoft" },
    { provider: "github", label: "Continue with GitHub" },
  ])("initiates authentication with $provider", async ({ provider, label }) => {
    const user = userEvent.setup();

    signInSocialMock.mockResolvedValue({ error: null });

    render(<AuthProviderButtons socialError={null} />);

    await user.click(screen.getByRole("button", { name: label }));

    expect(signInSocialMock).toHaveBeenCalledWith({
      provider,
      callbackURL: "/home",
      errorCallbackURL: "/signin",
    });
  });

  it("uses the current pathname as the error callback URL", async () => {
    const user = userEvent.setup();

    vi.mocked(usePathname).mockReturnValue("/signup");
    signInSocialMock.mockResolvedValue({ error: null });

    render(<AuthProviderButtons socialError={null} />);

    await user.click(
      screen.getByRole("button", { name: "Continue with Google" }),
    );

    expect(signInSocialMock).toHaveBeenCalledWith({
      provider: "google",
      callbackURL: "/home",
      errorCallbackURL: "/signup",
    });
  });

  it("shows a loading state and disables all providers while authentication is pending", async () => {
    const user = userEvent.setup();

    signInSocialMock.mockImplementation(() => new Promise(() => {}));

    render(<AuthProviderButtons socialError={null} />);

    await user.click(
      screen.getByRole("button", { name: "Continue with Google" }),
    );

    expect(screen.getByText("Redirecting...")).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Redirecting..." }),
    ).toBeDisabled();

    expect(
      screen.getByRole("button", { name: "Continue with Microsoft" }),
    ).toBeDisabled();

    expect(
      screen.getByRole("button", { name: "Continue with GitHub" }),
    ).toBeDisabled();
  });

  it("prevents additional authentication requests while a provider is pending", async () => {
    const user = userEvent.setup();

    signInSocialMock.mockImplementation(() => new Promise(() => {}));

    render(<AuthProviderButtons socialError={null} />);

    await user.click(
      screen.getByRole("button", { name: "Continue with Google" }),
    );

    await user.click(
      screen.getByRole("button", { name: "Continue with Microsoft" }),
    );

    expect(signInSocialMock).toHaveBeenCalledTimes(1);

    expect(signInSocialMock).toHaveBeenCalledWith({
      provider: "google",
      callbackURL: "/home",
      errorCallbackURL: "/signin",
    });
  });

  it("displays a generic error when the provider returns an error", async () => {
    const user = userEvent.setup();

    signInSocialMock.mockResolvedValue({
      error: { message: "Provider authentication failed" },
    });

    render(<AuthProviderButtons socialError={null} />);

    await user.click(
      screen.getByRole("button", { name: "Continue with Google" }),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Unable to continue with this provider. Please try again.",
    );

    expect(
      screen.getByRole("button", { name: "Continue with Google" }),
    ).toBeEnabled();
  });

  it("displays a generic error when the provider request rejects", async () => {
    const user = userEvent.setup();

    signInSocialMock.mockRejectedValue(new Error("Provider request failed"));

    render(<AuthProviderButtons socialError={null} />);

    await user.click(
      screen.getByRole("button", { name: "Continue with Google" }),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Unable to continue with this provider. Please try again.",
    );
  });

  it("displays a generic message for social authentication URL errors", () => {
    render(<AuthProviderButtons socialError="account_not_linked" />);

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Social authentication was unsuccessful. Please try again or use email.",
    );
  });

  it("does not display a generic message for email_not_verified", () => {
    render(<AuthProviderButtons socialError="email_not_verified" />);

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});

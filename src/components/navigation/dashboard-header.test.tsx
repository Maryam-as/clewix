import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import DashboardHeader from "./dashboard-header";

const { replace, signOut, toastError, setTheme } = vi.hoisted(() => ({
  replace: vi.fn(),
  signOut: vi.fn(),
  toastError: vi.fn(),
  setTheme: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
}));

vi.mock("@/lib/auth-client", () => ({
  authClient: { signOut },
}));

vi.mock("sonner", () => ({
  toast: { error: toastError },
}));

vi.mock("next-themes", () => ({
  useTheme: () => ({
    resolvedTheme: "light",
    setTheme,
  }),
}));

describe("DashboardHeader", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it("renders the dashboard branding and theme switcher", () => {
    render(<DashboardHeader />);

    expect(
      screen.getByRole("link", { name: "Clewix dashboard home" }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Toggle color theme" }),
    ).toBeInTheDocument();
  });

  it("toggles the theme when clicked", async () => {
    const user = userEvent.setup();

    render(<DashboardHeader />);

    await user.click(
      screen.getByRole("button", { name: "Toggle color theme" }),
    );

    expect(setTheme).toHaveBeenCalledWith("dark");
  });

  it("signs out successfully and redirects to /signin", async () => {
    const user = userEvent.setup();
    signOut.mockResolvedValue({ error: null });

    render(<DashboardHeader />);

    await user.click(screen.getByRole("button", { name: "Log out" }));

    await waitFor(() => {
      expect(signOut).toHaveBeenCalledOnce();
      expect(replace).toHaveBeenCalledWith("/signin");
    });

    expect(toastError).not.toHaveBeenCalled();
  });

  it("shows an error toast when sign-out returns an error", async () => {
    const user = userEvent.setup();

    signOut.mockResolvedValue({
      error: new Error("Authentication failure"),
    });

    render(<DashboardHeader />);

    await user.click(screen.getByRole("button", { name: "Log out" }));

    await waitFor(() => {
      expect(toastError).toHaveBeenCalledWith("Logout failed", {
        description: "Please check your connection and try again.",
      });
    });

    expect(replace).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Log out" })).toBeEnabled();
  });

  it("shows a generic toast when sign-out throws", async () => {
    const user = userEvent.setup();

    signOut.mockRejectedValue(new Error("Network failure"));

    render(<DashboardHeader />);

    await user.click(screen.getByRole("button", { name: "Log out" }));

    await waitFor(() => {
      expect(toastError).toHaveBeenCalledWith(
        "Something went wrong. Please try again.",
      );
    });

    expect(replace).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Log out" })).toBeEnabled();
  });

  it("shows a loading state while signing out", async () => {
    const user = userEvent.setup();

    let resolveSignOut!: (value: { error: null }) => void;

    signOut.mockImplementation(
      () =>
        new Promise<{ error: null }>((resolve) => {
          resolveSignOut = resolve;
        }),
    );

    render(<DashboardHeader />);

    await user.click(screen.getByRole("button", { name: "Log out" }));

    const logoutButton = await screen.findByRole("button", {
      name: "Logging out",
    });

    expect(signOut).toHaveBeenCalledOnce();
    expect(logoutButton).toBeDisabled();
    expect(logoutButton).toHaveAttribute("aria-busy", "true");

    await user.click(logoutButton);

    expect(signOut).toHaveBeenCalledOnce();

    resolveSignOut({ error: null });

    await waitFor(() => {
      expect(replace).toHaveBeenCalledWith("/signin");
    });
  });

  it("renders the account settings link", () => {
    render(<DashboardHeader />);

    expect(
      screen.getByRole("link", { name: "Account settings" }),
    ).toHaveAttribute("href", "/settings/account");
  });
});

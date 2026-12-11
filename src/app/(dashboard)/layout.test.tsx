import { beforeEach, describe, expect, it, vi } from "vitest";

import DashboardLayout from "./layout";

const { getSession, redirect } = vi.hoisted(() => ({
  getSession: vi.fn(),
  redirect: vi.fn(),
}));

vi.mock("@/lib/auth", () => ({
  auth: {
    api: {
      getSession,
    },
  },
}));

vi.mock("next/headers", () => ({
  headers: vi.fn().mockResolvedValue(new Headers()),
}));

vi.mock("next/navigation", () => ({
  redirect,
}));

describe("DashboardLayout authentication", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    redirect.mockImplementation(() => {
      throw new Error("NEXT_REDIRECT");
    });
  });

  it("redirects unauthenticated visitors to sign in", async () => {
    getSession.mockResolvedValue(null);

    await expect(
      DashboardLayout({ children: <div>Dashboard Content</div> }),
    ).rejects.toThrow("NEXT_REDIRECT");

    expect(redirect).toHaveBeenCalledWith("/signin");
  });

  it("renders the dashboard for authenticated visitors", async () => {
    getSession.mockResolvedValue({
      user: {
        id: "user-1",
        email: "user@example.com",
        emailVerified: true,
      },
      session: { id: "session-1", userId: "user-1" },
    });

    const result = await DashboardLayout({
      children: <div>Dashboard Content</div>,
    });

    expect(result).toBeTruthy();
    expect(getSession).toHaveBeenCalledOnce();
    expect(redirect).not.toHaveBeenCalled();
  });

  it("redirects authenticated visitors with unverified emails", async () => {
    getSession.mockResolvedValue({
      user: {
        id: "user-1",
        email: "user@example.com",
        emailVerified: false,
      },
      session: { id: "session-1", userId: "user-1" },
    });

    await expect(
      DashboardLayout({ children: <div>Dashboard Content</div> }),
    ).rejects.toThrow("NEXT_REDIRECT");

    expect(redirect).toHaveBeenCalledWith("/signin");
  });
});

import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";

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

import HomePage from "./page";

describe("HomePage authentication", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    redirect.mockImplementation(() => {
      throw new Error("NEXT_REDIRECT");
    });
  });

  it("redirects unauthenticated visitors to sign in", async () => {
    getSession.mockResolvedValue(null);

    await expect(HomePage()).rejects.toThrow("NEXT_REDIRECT");

    expect(redirect).toHaveBeenCalledWith("/signin");
  });

  it("renders Home for authenticated visitors", async () => {
    getSession.mockResolvedValue({
      user: { id: "user-1", email: "user@example.com" },
      session: { id: "session-1", userId: "user-1" },
    });

    render(await HomePage());

    expect(screen.getByRole("heading", { name: "Home" })).toBeInTheDocument();
    expect(redirect).not.toHaveBeenCalled();
  });
});

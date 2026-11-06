import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

import ResetPasswordPage from "./page";

vi.mock("@/components/auth/reset-password/reset-password-form", () => ({
  default: ({ token, error }: { token?: string; error?: string }) => (
    <div data-testid="reset-password-form">
      <span data-testid="token">{token ?? "no-token"}</span>
      <span data-testid="error">{error ?? "no-error"}</span>
    </div>
  ),
}));

describe("ResetPasswordPage", () => {
  afterEach(() => {
    cleanup();
  });

  it("passes the token from searchParams to the reset form", async () => {
    const page = await ResetPasswordPage({
      searchParams: Promise.resolve({ token: "valid-token" }),
    });

    render(page);

    expect(screen.getByTestId("token")).toHaveTextContent("valid-token");
    expect(screen.getByTestId("error")).toHaveTextContent("no-error");
  });

  it("passes the invalid-token error from searchParams to the reset form", async () => {
    const page = await ResetPasswordPage({
      searchParams: Promise.resolve({ error: "INVALID_TOKEN" }),
    });

    render(page);

    expect(screen.getByTestId("token")).toHaveTextContent("no-token");
    expect(screen.getByTestId("error")).toHaveTextContent("INVALID_TOKEN");
  });

  it("handles missing searchParams values", async () => {
    const page = await ResetPasswordPage({
      searchParams: Promise.resolve({}),
    });

    render(page);

    expect(screen.getByTestId("token")).toHaveTextContent("no-token");
    expect(screen.getByTestId("error")).toHaveTextContent("no-error");
  });
});

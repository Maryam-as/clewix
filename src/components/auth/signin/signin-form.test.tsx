import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

import SigninForm from "./signin-form";

vi.mock("../auth-brand", () => ({
  default: () => <div>AuthBrand</div>,
}));

vi.mock("../auth-divider", () => ({
  default: () => <div>AuthDivider</div>,
}));

vi.mock("../auth-footer", () => ({
  default: () => <div>AuthFooter</div>,
}));

vi.mock("../auth-header", () => ({
  default: ({ title }: { title: string }) => <h1>{title}</h1>,
}));

vi.mock("../auth-provider-buttons", () => ({
  default: ({ socialError }: { socialError: string | null }) => (
    <div data-testid="social-provider-buttons">
      {socialError ?? "No social error"}
    </div>
  ),
}));

vi.mock("../auth-shell", () => ({
  default: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
}));

vi.mock("./signin-email-form", () => ({
  default: () => <div>Email sign-in form</div>,
}));

vi.mock("./social-email-verification", () => ({
  default: () => <div>Social email verification</div>,
}));

describe("SigninForm", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders the social email verification screen for email_not_verified", () => {
    render(<SigninForm socialError="email_not_verified" />);

    expect(screen.getByText("Social email verification")).toBeInTheDocument();

    expect(
      screen.queryByRole("heading", { name: "Welcome back" }),
    ).not.toBeInTheDocument();

    expect(screen.queryByText("Email sign-in form")).not.toBeInTheDocument();

    expect(
      screen.queryByTestId("social-provider-buttons"),
    ).not.toBeInTheDocument();
  });

  it("renders the normal sign-in form when there is no social error", () => {
    render(<SigninForm socialError={null} />);

    expect(
      screen.getByRole("heading", { name: "Welcome back" }),
    ).toBeInTheDocument();

    expect(screen.getByText("Email sign-in form")).toBeInTheDocument();

    expect(screen.getByTestId("social-provider-buttons")).toHaveTextContent(
      "No social error",
    );

    expect(
      screen.queryByText("Social email verification"),
    ).not.toBeInTheDocument();
  });

  it("renders the normal sign-in form for other social errors", () => {
    render(<SigninForm socialError="account_not_linked" />);

    expect(
      screen.getByRole("heading", { name: "Welcome back" }),
    ).toBeInTheDocument();

    expect(screen.getByText("Email sign-in form")).toBeInTheDocument();

    expect(screen.getByTestId("social-provider-buttons")).toHaveTextContent(
      "account_not_linked",
    );

    expect(
      screen.queryByText("Social email verification"),
    ).not.toBeInTheDocument();
  });
});

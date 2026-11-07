import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import SecurityPage from "./page";

describe("SecurityPage", () => {
  it("renders the security section and change password form", () => {
    render(<SecurityPage />);

    expect(
      screen.getByRole("heading", { name: "Security" }),
    ).toBeInTheDocument();

    expect(
      screen.getByText("Manage your password and account security."),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { name: "Change password" }),
    ).toBeInTheDocument();

    expect(
      screen.getByText("Update your password to keep your account secure."),
    ).toBeInTheDocument();

    expect(screen.getByLabelText("Current password")).toBeInTheDocument();
    expect(screen.getByLabelText("New password")).toBeInTheDocument();
    expect(screen.getByLabelText("Confirm new password")).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Update password" }),
    ).toBeInTheDocument();
  });
});

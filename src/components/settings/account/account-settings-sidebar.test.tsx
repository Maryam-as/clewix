import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

import AccountSettingsSidebar from "./account-settings-sidebar";

const { usePathname } = vi.hoisted(() => ({
  usePathname: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  usePathname,
}));

describe("AccountSettingsSidebar", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("marks Security as active on the security route", () => {
    usePathname.mockReturnValue("/settings/account/security");

    render(<AccountSettingsSidebar />);

    const securityLink = screen.getByRole("link", { name: "Security" });

    expect(securityLink).toHaveAttribute("href", "/settings/account/security");
    expect(securityLink).toHaveAttribute("aria-current", "page");
  });

  it("does not mark Security as active on the account overview route", () => {
    usePathname.mockReturnValue("/settings/account");

    render(<AccountSettingsSidebar />);

    const securityLink = screen.getByRole("link", { name: "Security" });

    expect(securityLink).toHaveAttribute("href", "/settings/account/security");
    expect(securityLink).not.toHaveAttribute("aria-current");
  });
});

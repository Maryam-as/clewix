import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import ConnectedAccounts from "./connected-accounts";

const { listAccountsMock, linkSocialMock, unlinkAccountMock } = vi.hoisted(
  () => ({
    listAccountsMock: vi.fn(),
    linkSocialMock: vi.fn(),
    unlinkAccountMock: vi.fn(),
  }),
);

vi.mock("@/lib/auth-client", () => ({
  authClient: {
    listAccounts: listAccountsMock,
    linkSocial: linkSocialMock,
    unlinkAccount: unlinkAccountMock,
  },
}));

describe("ConnectedAccounts", () => {
  beforeEach(() => {
    window.history.replaceState({}, "", "/settings/account/security");
    listAccountsMock.mockResolvedValue({ data: [] });
  });

  afterEach(() => {
    cleanup();
    window.history.replaceState({}, "", "/");
    vi.clearAllMocks();
  });

  it("shows a loading message while accounts are being fetched", () => {
    listAccountsMock.mockReturnValue(new Promise(() => {}));

    render(<ConnectedAccounts />);

    expect(screen.getByRole("status")).toHaveTextContent(
      "Loading connected accounts...",
    );
  });

  it("renders all available social providers", async () => {
    render(<ConnectedAccounts />);

    expect(await screen.findByText("Google")).toBeInTheDocument();
    expect(screen.getByText("GitHub")).toBeInTheDocument();
    expect(screen.getByText("Microsoft")).toBeInTheDocument();

    expect(screen.getAllByRole("button", { name: "Connect" })).toHaveLength(3);
  });

  it("shows the email and password account when connected", async () => {
    listAccountsMock.mockResolvedValue({
      data: [{ id: "credential-1", providerId: "credential" }],
    });

    render(<ConnectedAccounts />);

    expect(await screen.findByText("Email and password")).toBeInTheDocument();
    expect(
      screen.getByText("Sign in using your email and password."),
    ).toBeInTheDocument();
    expect(screen.getByText("Connected")).toBeInTheDocument();
  });

  it("shows Disconnect for an already connected social provider", async () => {
    listAccountsMock.mockResolvedValue({
      data: [{ id: "google-1", providerId: "google" }],
    });

    render(<ConnectedAccounts />);

    expect(
      await screen.findByText("Connected to your account."),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Disconnect" }),
    ).toBeInTheDocument();

    expect(screen.getAllByRole("button", { name: "Connect" })).toHaveLength(2);
  });

  it("starts the OAuth flow with the correct provider and callback URLs", async () => {
    const user = userEvent.setup();

    linkSocialMock.mockResolvedValue({ error: null });

    render(<ConnectedAccounts />);

    const connectButtons = await screen.findAllByRole("button", {
      name: "Connect",
    });

    await user.click(connectButtons[0]);

    expect(linkSocialMock).toHaveBeenCalledWith({
      provider: "google",
      callbackURL: "/settings/account/security",
      errorCallbackURL: "/settings/account/security",
    });
  });

  it("disconnects an account and reloads the connected accounts", async () => {
    const user = userEvent.setup();

    listAccountsMock
      .mockResolvedValueOnce({
        data: [
          { id: "google-1", providerId: "google" },
          { id: "github-1", providerId: "github" },
        ],
      })
      .mockResolvedValueOnce({
        data: [{ id: "github-1", providerId: "github" }],
      });

    unlinkAccountMock.mockResolvedValue({ error: null });

    render(<ConnectedAccounts />);

    const disconnectButtons = await screen.findAllByRole("button", {
      name: "Disconnect",
    });

    await user.click(disconnectButtons[0]);

    expect(unlinkAccountMock).toHaveBeenCalledWith({
      accountId: "google-1",
    });

    expect(
      await screen.findByText("Connect your Google account."),
    ).toBeInTheDocument();
  });

  it("prevents disconnecting the only connected account", async () => {
    listAccountsMock.mockResolvedValue({
      data: [{ id: "google-1", providerId: "google" }],
    });

    render(<ConnectedAccounts />);

    const disconnectButton = await screen.findByRole("button", {
      name: "Disconnect",
    });

    expect(disconnectButton).toBeDisabled();
  });

  it("shows an error when the OAuth provider cannot be linked", () => {
    window.history.replaceState(
      {},
      "",
      "/settings/account/security?error=unable_to_link_account",
    );

    render(<ConnectedAccounts />);

    expect(screen.getByRole("alert")).toHaveTextContent(
      "We couldn't link this account. Please check the provider account and try again.",
    );
  });

  it("shows an error when the provider email does not match", () => {
    window.history.replaceState(
      {},
      "",
      "/settings/account/security?error=email_does_not_match",
    );

    render(<ConnectedAccounts />);

    expect(screen.getByRole("alert")).toHaveTextContent(
      "The provider account uses a different email address from your Clewix account.",
    );
  });

  it("shows an error when the provider account belongs to another user", () => {
    window.history.replaceState(
      {},
      "",
      "/settings/account/security?error=account_already_linked_to_different_user",
    );

    render(<ConnectedAccounts />);

    expect(screen.getByRole("alert")).toHaveTextContent(
      "This provider account is already linked to another Clewix account.",
    );
  });

  it("shows a generic error for an unrecognized OAuth error", () => {
    window.history.replaceState(
      {},
      "",
      "/settings/account/security?error=unknown_error",
    );

    render(<ConnectedAccounts />);

    expect(screen.getByRole("alert")).toHaveTextContent(
      "We couldn't connect this account. Please try again.",
    );
  });

  it("shows an error when connected accounts cannot be loaded", async () => {
    listAccountsMock.mockResolvedValue({
      data: null,
      error: { message: "Request failed" },
    });

    render(<ConnectedAccounts />);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "We couldn't load your connected accounts. Please try again.",
    );
  });

  it("shows an error when loading connected accounts throws", async () => {
    listAccountsMock.mockRejectedValue(new Error("Network error"));

    render(<ConnectedAccounts />);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "We couldn't load your connected accounts. Please try again.",
    );
  });

  it("shows an error when connecting a provider fails", async () => {
    const user = userEvent.setup();

    linkSocialMock.mockResolvedValue({
      error: { message: "Request failed" },
    });

    render(<ConnectedAccounts />);

    await user.click(
      (await screen.findAllByRole("button", { name: "Connect" }))[0],
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "We couldn't complete this action. Please try again.",
    );
  });

  it("shows an error when connecting a provider throws", async () => {
    const user = userEvent.setup();

    linkSocialMock.mockRejectedValue(new Error("Network error"));

    render(<ConnectedAccounts />);

    await user.click(
      (await screen.findAllByRole("button", { name: "Connect" }))[0],
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "We couldn't complete this action. Please try again.",
    );
  });

  it("shows an error when disconnecting a provider fails", async () => {
    const user = userEvent.setup();

    listAccountsMock.mockResolvedValue({
      data: [
        { id: "google-1", providerId: "google" },
        { id: "github-1", providerId: "github" },
      ],
    });

    unlinkAccountMock.mockResolvedValue({
      error: { message: "Request failed" },
    });

    render(<ConnectedAccounts />);

    await user.click(
      (await screen.findAllByRole("button", { name: "Disconnect" }))[0],
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "We couldn't complete this action. Please try again.",
    );
  });

  it("shows an error when disconnecting a provider throws", async () => {
    const user = userEvent.setup();

    listAccountsMock.mockResolvedValue({
      data: [
        { id: "google-1", providerId: "google" },
        { id: "github-1", providerId: "github" },
      ],
    });

    unlinkAccountMock.mockRejectedValue(new Error("Network error"));

    render(<ConnectedAccounts />);

    await user.click(
      (await screen.findAllByRole("button", { name: "Disconnect" }))[0],
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "We couldn't complete this action. Please try again.",
    );
  });
});

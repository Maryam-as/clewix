"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Check, Mail, Unlink } from "lucide-react";

import {
  GitHubIcon,
  GoogleIcon,
  MicrosoftIcon,
} from "@/components/auth/provider-icons";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { authClient } from "@/lib/auth-client";

type Account = NonNullable<
  Awaited<ReturnType<typeof authClient.listAccounts>>["data"]
>[number];

const SOCIAL_PROVIDERS = [
  { id: "google", name: "Google" },
  { id: "github", name: "GitHub" },
  { id: "microsoft", name: "Microsoft" },
] as const;

const LOAD_ERROR =
  "We couldn't load your connected accounts. Please try again.";

const ACTION_ERROR = "We couldn't complete this action. Please try again.";

function getOAuthErrorMessage(error: string | null) {
  if (!error) return null;

  switch (error.toUpperCase()) {
    case "UNABLE_TO_LINK_ACCOUNT":
      return "We couldn't link this account. Please check the provider account and try again.";

    case "EMAIL_DOES_NOT_MATCH":
      return "The provider account uses a different email address from your Clewix account.";

    case "ACCOUNT_ALREADY_LINKED_TO_DIFFERENT_USER":
      return "This provider account is already linked to another Clewix account.";

    default:
      return "We couldn't connect this account. Please try again.";
  }
}

function subscribeToLocation(callback: () => void) {
  window.addEventListener("popstate", callback);

  return () => {
    window.removeEventListener("popstate", callback);
  };
}

function getLocationSearch() {
  return window.location.search;
}

function getServerLocationSearch() {
  return "";
}

export default function ConnectedAccounts() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isWorking, setIsWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const search = useSyncExternalStore(
    subscribeToLocation,
    getLocationSearch,
    getServerLocationSearch,
  );

  const oauthMessage = getOAuthErrorMessage(
    new URLSearchParams(search).get("error"),
  );

  async function loadAccounts() {
    try {
      const { data, error: responseError } = await authClient.listAccounts();

      if (responseError || !data) {
        setError(LOAD_ERROR);
        return;
      }

      setAccounts(data);
    } catch {
      setError(LOAD_ERROR);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function fetchInitialAccounts() {
      try {
        const { data, error: responseError } = await authClient.listAccounts();

        if (cancelled) return;

        if (responseError || !data) {
          setError(LOAD_ERROR);
          return;
        }

        setAccounts(data);
      } catch {
        if (!cancelled) {
          setError(LOAD_ERROR);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    fetchInitialAccounts();

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleConnect(
    provider: (typeof SOCIAL_PROVIDERS)[number]["id"],
  ) {
    if (isWorking) return;

    setIsWorking(true);
    setError(null);

    try {
      const { error: responseError } = await authClient.linkSocial({
        provider,
        callbackURL: "/settings/account/security",
        errorCallbackURL: "/settings/account/security",
      });

      if (responseError) {
        setError(ACTION_ERROR);
        setIsWorking(false);
      }
      // On success, Better Auth handles the OAuth redirect.
    } catch {
      setError(ACTION_ERROR);
      setIsWorking(false);
    }
  }

  async function handleDisconnect(accountId: string) {
    if (isWorking || accounts.length <= 1) return;

    setIsWorking(true);
    setError(null);

    try {
      const { error: responseError } = await authClient.unlinkAccount({
        accountId,
      });

      if (responseError) {
        setError(ACTION_ERROR);
        return;
      }

      setIsLoading(true);
      setError(null);

      await loadAccounts();
    } catch {
      setError(ACTION_ERROR);
    } finally {
      setIsWorking(false);
    }
  }

  const credentialAccount = accounts.find(
    (account) => account.providerId === "credential",
  );

  return (
    <div className="space-y-4">
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}

      {oauthMessage && (
        <p role="alert" className="text-sm text-danger">
          {oauthMessage}
        </p>
      )}

      {isLoading ? (
        <p role="status" className="text-sm text-muted-foreground">
          Loading connected accounts...
        </p>
      ) : (
        <div className="space-y-4">
          {credentialAccount && (
            <div className="flex items-center justify-between gap-4">
              <div className="flex min-w-0 items-center gap-3">
                <Mail
                  aria-hidden="true"
                  className="size-4 shrink-0 text-muted-foreground"
                />
                <div className="min-w-0">
                  <p className="text-sm font-medium">Email and password</p>
                  <p className="text-xs text-muted-foreground">
                    Sign in using your email and password.
                  </p>
                </div>
              </div>

              <span className="flex shrink-0 items-center gap-1.5 text-xs font-medium text-success">
                <Check aria-hidden="true" className="size-3.5" />
                Connected
              </span>
            </div>
          )}

          {credentialAccount && <Separator />}

          {SOCIAL_PROVIDERS.map((provider, index) => {
            const linkedAccount = accounts.find(
              (account) => account.providerId === provider.id,
            );

            return (
              <div key={provider.id}>
                {index > 0 && <Separator className="mb-4" />}

                <div className="flex items-center justify-between gap-4">
                  <div className="flex min-w-0 items-center gap-3">
                    {provider.id === "google" ? (
                      <GoogleIcon className="size-4 shrink-0" />
                    ) : provider.id === "github" ? (
                      <GitHubIcon className="size-4 shrink-0 text-muted-foreground" />
                    ) : (
                      <MicrosoftIcon className="size-4 shrink-0" />
                    )}

                    <div className="min-w-0">
                      <p className="text-sm font-medium">{provider.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {linkedAccount
                          ? "Connected to your account."
                          : `Connect your ${provider.name} account.`}
                      </p>
                    </div>
                  </div>

                  {linkedAccount ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={isWorking || accounts.length <= 1}
                      onClick={() => handleDisconnect(linkedAccount.id)}
                    >
                      <Unlink aria-hidden="true" />
                      Disconnect
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isWorking}
                      onClick={() => handleConnect(provider.id)}
                    >
                      Connect
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { Loader2 } from "lucide-react";

import { GoogleIcon, MicrosoftIcon, GitHubIcon } from "./provider-icons";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

const providers = [
  { id: "google", label: "Continue with Google", Icon: GoogleIcon },
  { id: "microsoft", label: "Continue with Microsoft", Icon: MicrosoftIcon },
  { id: "github", label: "Continue with GitHub", Icon: GitHubIcon },
] as const;

type AuthProviderButtonsProps = {
  socialError: string | null;
};

export default function AuthProviderButtons({
  socialError,
}: AuthProviderButtonsProps) {
  const pathname = usePathname();
  const [pendingProvider, setPendingProvider] = useState<
    (typeof providers)[number]["id"] | null
  >(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSocialSignIn(
    provider: (typeof providers)[number]["id"],
  ) {
    setPendingProvider(provider);
    setError(null);

    try {
      const { error: signInError } = await authClient.signIn.social({
        provider,
        callbackURL: "/home",
        errorCallbackURL: pathname,
      });

      if (signInError) {
        setError("Unable to continue with this provider. Please try again.");
        setPendingProvider(null);
      }
    } catch {
      setError("Unable to continue with this provider. Please try again.");
      setPendingProvider(null);
    }
  }

  return (
    <section
      aria-label="Social authentication options"
      className="mt-6 flex flex-col gap-2"
    >
      {providers.map(({ id, label, Icon }) => {
        const isPending = pendingProvider === id;

        return (
          <Button
            key={id}
            type="button"
            variant="outline"
            disabled={pendingProvider !== null}
            onClick={() => handleSocialSignIn(id)}
            className="h-11 w-full border-border bg-surface text-foreground hover:bg-background hover:text-foreground"
          >
            {isPending ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Icon className="size-4" />
            )}
            {isPending ? "Redirecting..." : label}
          </Button>
        );
      })}

      {(error ||
        (socialError &&
          socialError !== "email_not_verified" &&
          pendingProvider === null)) && (
        <p role="alert" className="text-sm text-danger">
          {error ??
            "Social authentication was unsuccessful. Please try again or use email."}
        </p>
      )}
    </section>
  );
}

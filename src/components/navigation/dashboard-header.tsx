"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, Settings } from "lucide-react";
import { useState } from "react";

import ClewixLogo from "@/components/brand/clewix-logo";
import ThemeSwitcher from "@/components/theme/theme-switcher";
import { buttonVariants } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

export default function DashboardHeader() {
  const router = useRouter();

  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    if (isLoggingOut) return;

    setIsLoggingOut(true);

    try {
      const { error } = await authClient.signOut();

      if (error) {
        toast.error("Logout failed", {
          description: "Please check your connection and try again.",
        });

        setIsLoggingOut(false);
        return;
      }

      router.replace("/signin");
    } catch {
      toast.error("Something went wrong. Please try again.");
      setIsLoggingOut(false);
    }
  }

  return (
    <header className="border-b border-border bg-surface">
      <nav
        aria-label="Dashboard navigation"
        className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8"
      >
        <Link
          href="/home"
          aria-label="Clewix dashboard home"
          className="flex min-h-11 shrink-0 items-center gap-2 rounded-lg border border-transparent px-2 py-1 text-primary outline-none transition-opacity hover:opacity-80 focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20"
        >
          <ClewixLogo className="size-8 shrink-0" />
          <span className="text-lg font-semibold tracking-tight">Clewix</span>
        </Link>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          <ThemeSwitcher />

          <Link
            href="/settings/account"
            aria-label="Account settings"
            title="Account settings"
            className={`${buttonVariants({ variant: "ghost" })} min-h-11 min-w-11 shrink-0 rounded-lg text-muted-foreground`}
          >
            <Settings aria-hidden="true" className="size-4.5 shrink-0" />
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            aria-busy={isLoggingOut}
            aria-label={isLoggingOut ? "Logging out" : "Log out"}
            className={`${buttonVariants({ variant: "ghost" })} min-h-11 min-w-11 gap-2 px-3`}
          >
            <LogOut aria-hidden="true" className="size-4.5 shrink-0" />
            <span className="hidden sm:inline">
              {isLoggingOut ? "Logging out…" : "Log out"}
            </span>
          </button>
        </div>
      </nav>
    </header>
  );
}

import Link from "next/link";
import { LogIn } from "lucide-react";

import ClewixLogo from "@/components/brand/clewix-logo";
import ThemeSwitcher from "@/components/theme/theme-switcher";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";

export default function PublicHeader() {
  return (
    <header className="border-b border-border bg-surface">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8"
      >
        <Link
          href="/"
          aria-label="Clewix home"
          className="flex min-h-11 shrink-0 items-center gap-2 rounded-lg border border-transparent px-2 py-1 text-primary outline-none transition-opacity hover:opacity-90 focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20"
        >
          <ClewixLogo className="size-8 shrink-0" />
          <span className="text-lg font-semibold tracking-tight">Clewix</span>
        </Link>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          <ThemeSwitcher />

          <Link
            href="/signin"
            aria-label="Sign in"
            className={`${buttonVariants({ variant: "ghost" })} min-h-11 min-w-11 gap-2 px-3`}
          >
            <LogIn aria-hidden="true" className="size-4.5 shrink-0" />
            <span className="hidden sm:inline">Sign in</span>
          </Link>

          <Link
            href="/signup"
            className={cn(
              buttonVariants({ size: "lg" }),
              "hidden sm:inline-flex",
            )}
          >
            Get started
          </Link>
        </div>
      </nav>
    </header>
  );
}

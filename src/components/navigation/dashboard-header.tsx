import Link from "next/link";

import ClewixLogo from "@/components/brand/clewix-logo";
import ThemeSwitcher from "@/components/theme/theme-switcher";

export default function DashboardHeader() {
  return (
    <header className="border-b border-border bg-surface">
      <nav
        aria-label="Dashboard navigation"
        className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8"
      >
        <Link
          href="/home"
          aria-label="Clewix dashboard home"
          className="flex min-h-11 shrink-0 items-center gap-2 rounded-lg border border-transparent px-2 py-1 text-primary outline-none transition-colors hover:opacity-90 focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20"
        >
          <ClewixLogo className="size-8 shrink-0" />
          <span className="text-lg font-semibold tracking-tight">Clewix</span>
        </Link>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          <ThemeSwitcher />
        </div>
      </nav>
    </header>
  );
}

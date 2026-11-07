"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldCheck } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";

export default function AccountSettingsSidebar() {
  const pathname = usePathname();
  const isSecurityActive = pathname === "/settings/account/security";

  return (
    <aside className="w-full shrink-0 lg:w-56">
      <nav
        aria-label="Account settings"
        className="flex gap-1 overflow-x-auto border-b border-border pb-2 lg:flex-col lg:overflow-visible lg:border-b-0 lg:pb-0"
      >
        <p className="hidden px-3 pb-2 text-xs font-semibold tracking-wide text-muted-foreground lg:block">
          ACCOUNT
        </p>

        <Link
          href="/settings/account/security"
          aria-current={isSecurityActive ? "page" : undefined}
          className={`${buttonVariants({ variant: "ghost" })} min-h-10 justify-start gap-3 px-3 py-2 text-sm font-medium ${
            isSecurityActive
              ? "bg-primary/10 text-primary hover:bg-primary/10"
              : "text-muted-foreground"
          }`}
        >
          <ShieldCheck aria-hidden="true" className="size-4 shrink-0" />
          <span>Security</span>
        </Link>
      </nav>
    </aside>
  );
}

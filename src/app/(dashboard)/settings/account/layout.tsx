import { type ReactNode } from "react";

import AccountSettingsSidebar from "@/components/settings/account/account-settings-sidebar";

type AccountSettingsLayoutProps = {
  children: ReactNode;
};

export default function AccountSettingsLayout({
  children,
}: AccountSettingsLayoutProps) {
  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          Account settings
        </h1>
        <p className="text-sm text-muted-foreground">
          Manage your account and security preferences.
        </p>
      </header>

      <div className="flex flex-col gap-6 lg:flex-row lg:gap-10">
        <AccountSettingsSidebar />

        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}

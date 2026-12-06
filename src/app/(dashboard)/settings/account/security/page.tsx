import { LockKeyhole, Link2 } from "lucide-react";

import ConnectedAccounts from "@/components/settings/account/connected-accounts";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import ChangePasswordForm from "@/components/settings/account/change-password-form";

export default function AccountSettingsPage() {
  return (
    <section aria-labelledby="security-heading" className="space-y-6">
      <div className="space-y-1">
        <h2
          id="security-heading"
          className="text-lg font-semibold tracking-tight"
        >
          Security
        </h2>
        <p className="text-sm text-muted-foreground">
          Manage your password and account security.
        </p>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>
            <h3 className="flex items-center gap-3">
              <LockKeyhole aria-hidden="true" className="size-4 shrink-0" />
              Change password
            </h3>
          </CardTitle>
          <CardDescription>
            Update your password to keep your account secure.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ChangePasswordForm />
        </CardContent>
      </Card>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>
            <h3 className="flex items-center gap-3">
              <Link2 aria-hidden="true" className="size-4 shrink-0" />
              Connected accounts
            </h3>
          </CardTitle>
          <CardDescription>
            Manage the third-party accounts connected to your Clewix account.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ConnectedAccounts />
        </CardContent>
      </Card>
    </section>
  );
}

import { type ReactNode } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import DashboardHeader from "@/components/navigation/dashboard-header";
import { auth } from "@/lib/auth";

type DashboardLayoutProps = {
  children: ReactNode;
};

export default async function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  const authResult = await auth.api.getSession({ headers: await headers() });

  if (!authResult || !authResult.user.emailVerified) {
    redirect("/signin");
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <DashboardHeader />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {children}
      </main>
    </div>
  );
}

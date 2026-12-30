import type { Metadata } from "next";
import type { ReactNode } from "react";
import { DashboardShell } from "@/components/shared/dashboard-shell";
import { getCurrentUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Dashboard", robots: { index: false, follow: false } };

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();
  // Every page under /dashboard calls requireUser(<its own path + search>).
  // Letting the page handle an expired session preserves the exact `next` URL
  // (e.g. /dashboard/invites/new?theme=christmas-cat) instead of clobbering it
  // with /dashboard here.
  if (!user) return children;
  return (
    <DashboardShell userName={user.name} photoUrl={user.photoUrl}>
      {children}
    </DashboardShell>
  );
}

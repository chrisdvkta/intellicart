import type { Metadata } from "next";
import type { ReactNode } from "react";
import AdminNav from "@/components/admin/admin-nav";
import AdminSignIn from "@/components/admin/admin-sign-in";
import { PageShell } from "@/components/ui/page-intro";
import { getSessionUser } from "@/lib/session";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · Admin" } };

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const user = await getSessionUser();

  return (
    <PageShell className="pb-24">
      {user?.admin ? (
        <>
          <AdminNav />
          <div className="mt-8">{children}</div>
        </>
      ) : (
        <AdminSignIn signedIn={Boolean(user)} />
      )}
    </PageShell>
  );
}

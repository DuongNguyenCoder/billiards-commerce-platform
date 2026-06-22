import type { ReactNode } from "react";

import { AdminSidebar } from "./admin-sidebar";
import { AdminHeader } from "./admin-header";

type AdminShellProps = {
  children: ReactNode;
  email: string;
};
export function AdminShell({ children, email }: AdminShellProps) {
  return (
    <div className="flex min-h-screen overflow-hidden bg-background">
      <AdminSidebar />

      <div className="flex flex-1 flex-col bg-muted/20">
        <AdminHeader email={email} />

        <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-screen-2xl">{children}</div>
        </main>
      </div>
    </div>
  );
}

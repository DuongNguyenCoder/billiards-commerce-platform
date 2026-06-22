import { AdminUserNav } from "./admin-user-nav";
import Link from "next/link";

type AdminHeaderProps = {
  email: string;
};
export function AdminHeader({ email }: AdminHeaderProps) {
  return (
    <header className="flex h-16 items-center justify-between border-b bg-card px-4 sm:px-6 lg:px-8">
      {/* Left */}
      <div>
        <h1 className="text-base font-semibold tracking-tight text-foreground">
          Admin Dashboard
        </h1>
      </div>

      {/* Right */}
      <div className="flex items-center gap-3">
        <Link
          href="/"
          target="_blank"
          className="inline-flex h-10 items-center rounded-xl border border-border px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted"
        >
          Về trang chủ
        </Link>

        <AdminUserNav email={email} />
      </div>
    </header>
  );
}

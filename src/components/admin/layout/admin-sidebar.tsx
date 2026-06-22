"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { ADMIN_NAVIGATION } from "./constants/admin-navigation";

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-72 shrink-0 border-r bg-card lg:block">
      {/* Logo */}
      <div className="flex h-16 items-center border-b px-6">
        <Link
          href="/admin"
          className="text-base font-semibold tracking-tight text-foreground"
        >
          TRANG QUẢN TRỊ
        </Link>
      </div>

      {/* Navigation */}
      <nav className="space-y-1 p-4">
        {ADMIN_NAVIGATION.map((item) => {
          const Icon = item.icon;

          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />

              <span className="truncate">{item.title}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

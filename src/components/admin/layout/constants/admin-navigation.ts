import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  Users,
  UserKey,
  PackageCheck,
  Store,
  Ticket,
} from "lucide-react";

export type AdminNavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
};

export const ADMIN_NAVIGATION: AdminNavItem[] = [
  {
    title: "Dashboard",
    href: "/admin",
    icon: LayoutDashboard,
  },
  {
    title: "Sản phẩm",
    href: "/admin/products",
    icon: Store,
  },
  {
    title: "Đơn đặt hàng",
    href: "/admin/orders",
    icon: PackageCheck,
  },
  {
    title: "Khách hàng",
    href: "/admin/customers",
    icon: Users,
  },
  {
    title: "Mã giảm giá",
    href: "/admin/coupons",
    icon: Ticket,
  },
  {
    title: "Tài khoản",
    href: "/admin/accounts",
    icon: UserKey,
  },
];

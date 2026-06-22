import { DbRole, DbOrderStatus, DbProductType } from "@/types/database";

export type PaginationQuery = {
  limit?: number;
  page?: number;
};

export type BaseListQuery = {
  limit?: number;
  page?: number;
};

export type OrderDirection = "asc" | "desc";

// Unified orderBy fields across models (based on prisma schema)
export type OrderByField =
  | "createdAt"
  | "updatedAt"
  | "email"
  | "fullName"
  | "phone"
  | "status"
  | "role"
  | "isActive"
  | "code"
  | "type";

export type OrderBy = Partial<Record<OrderByField, OrderDirection>>;

export type UserListQuery = {
  email?: string;
  role?: DbRole;
  orderBy?: OrderBy;
};

export type CustomerListQuery = {
  fullName?: string;
  phone?: string;
  email?: string;
  orderBy?: OrderBy;
};

export type OrderListQuery = {
  customerId?: string;
  fullName?: string;
  phone?: string;
  email?: string;
  status?: DbOrderStatus;
  item?: string;
  orderBy?: OrderBy;
};

export type ProductListQuery = {
  name?: string;
  type?: DbProductType;
  isActive?: boolean;
  orderBy?: OrderBy;
};

export type CouponListQuery = {
  code?: string;
  isActive?: boolean;
  expireAt?: Date;
  orderBy?: OrderBy;
};

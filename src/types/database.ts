import type {
  Coupon,
  Customer,
  Order,
  Product,
  ProductType,
  User,
} from "@/../prisma/generated/prisma/client";

export type DbUser = User;
export type DbCustomer = Customer;
export type DbOrder = Order;
export type DbProduct = Product;
export type DbCoupon = Coupon;

export type DbRole = User["role"];
export type DbOrderStatus = Order["status"];

export type DbCustomerWithOrders = Customer & {
  orders: Order[];
};

export type DbOrderWithCustomer = Order & {
  customer: Customer | null;
};

export type DbProductType = ProductType;

export type OrderProductItem = {
  productId: string;
  name: string;
  image: string;
  isActive: boolean;
  price: number;
  quantity: number;
};

export type OrderCouponOption = {
  id: string;
  code: string;
  discount: number;
};

export type OrderCreateFormValues = {
  fullName: string;
  phone: string;
  email?: string;
  address: string;
  note?: string;
  couponId?: string;
  totalAmount: number;
  bill?: string;
  items: {
    quantity: number;
    unitPrice: number;
    productId: string;
    productName: string;
  }[];
};

export type CreateOrderItemInput = {
  productId: string;
  quantity: number;
  unitPrice: number;
};

export type ResolvedOrderItem = {
  productId?: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
};

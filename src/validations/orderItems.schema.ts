import { z } from "zod";

export const orderItemSchema = z.object({
  orderId: z.string().trim().min(1, "Order ID là bắt buộc"),

  productId: z.string().trim().optional(),

  productName: z
    .string()
    .trim()
    .min(1, "Tên sản phẩm là bắt buộc")
    .max(255, "Tên sản phẩm quá dài"),

  quantity: z
    .number({
      error: "Số lượng phải là số",
    })
    .int("Số lượng phải là số nguyên")
    .min(1, "Số lượng tối thiểu là 1"),

  unitPrice: z
    .number({
      error: "Đơn giá phải là số",
    })
    .int("Đơn giá phải là số nguyên")
    .min(0, "Đơn giá không hợp lệ"),

  totalPrice: z
    .number({
      error: "Tổng giá phải là số",
    })
    .int("Tổng giá phải là số nguyên")
    .min(0, "Tổng giá không hợp lệ"),
});

export const createOrderItemSchema = orderItemSchema
  .omit({
    orderId: true,
    productName: true,
    totalPrice: true,
  })
  .extend({
    productId: z.string().trim().min(1, "Product ID là bắt buộc"),
  });

export const updateOrderItemSchema = orderItemSchema.partial();

export type CreateOrderItemInput = z.infer<typeof createOrderItemSchema>;
export type UpdateOrderItemInput = z.infer<typeof updateOrderItemSchema>;

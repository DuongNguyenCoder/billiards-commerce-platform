import { createOrderItemSchema } from "@/validations/orderItems.schema";
import z from "zod";

export const orderStatusSchema = z.enum(["PENDING", "PROCESSED"]);
export const orderPhoneSchema = z
  .string()
  .trim()
  .regex(/^0\d{9}$/, "Số điện thoại phải gồm 10 chữ số và bắt đầu bằng 0");

export const createOrderSchema = z
  .object({
    customerId: z.string().cuid().optional(),
    couponId: z.string().cuid().optional(),
    fullName: z.string().trim().min(2, "Họ tên phải có ít nhất 2 ký tự"),
    phone: orderPhoneSchema,
    email: z.string().trim().email("Email không hợp lệ").optional(),
    address: z
      .string()
      .trim()
      .min(1, "Nhập địa chỉ của bạn nha")
      .max(500, "Địa chỉ quá dài"),
    note: z.string().trim().max(1000, "Ghi chú quá dài").optional(),

    bill: z
      .string()
      .trim()
      .url("URL hóa đơn không hợp lệ")
      .optional()
      .or(z.literal("")),

    totalAmount: z
      .number({
        error: "Tổng tiền phải là số",
      })
      .int("Tổng tiền phải là số nguyên")
      .min(0, "Tổng tiền không hợp lệ"),

    discount: z
      .number({
        error: "Giảm giá phải là số",
      })
      .int("Giảm giá phải là số nguyên")
      .min(0, "Giảm giá không hợp lệ")
      .default(0),

    status: orderStatusSchema.optional().default("PENDING"),
    items: z.array(createOrderItemSchema).min(1, "Phải có ít nhất 1 sản phẩm"),
  })
  .strict();

export const updateOrderSchema = createOrderSchema.partial().strict();

export type CreateOrderInput = z.input<typeof createOrderSchema>;
export type UpdateOrderInput = z.infer<typeof updateOrderSchema>;

export type CreateOrderPersistenceInput = Omit<CreateOrderInput, "items">;

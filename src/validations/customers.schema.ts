import z from "zod";

export const customerPhoneSchema = z
  .string()
  .trim()
  .regex(/^0\d{9}$/, "Số điện thoại phải gồm 10 chữ số và bắt đầu bằng 0");

export const createCustomerSchema = z
  .object({
    fullName: z.string().trim().min(2, "Họ tên phải có ít nhất 2 ký tự"),
    phone: customerPhoneSchema,
    email: z.string().trim().email("Email không hợp lệ").optional(),
  })
  .strict();

export const updateCustomerSchema = createCustomerSchema.partial().strict();

export type CreateCustomerInput = z.infer<typeof createCustomerSchema>;
export type UpdateCustomerInput = z.infer<typeof updateCustomerSchema>;

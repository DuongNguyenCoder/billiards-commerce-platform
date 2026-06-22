import { z } from "zod";

export const couponSchema = z.object({
  code: z
    .string()
    .trim()
    .min(3, "Mã giảm giá tối thiểu 3 ký tự")
    .max(50, "Mã giảm giá quá dài")
    .transform((val) => val.toUpperCase()),

  discount: z
    .number({
      error: "Giảm giá phải là số",
    })
    .int("Giảm giá phải là số nguyên")
    .min(1, "Giảm giá phải lớn hơn 0"),

  quantity: z
    .number({
      error: "Số lượng phải là số",
    })
    .int("Số lượng phải là số nguyên")
    .positive("Số lượng phải lớn hơn 0")
    .optional(),

  usedCount: z.number().int().min(0).default(0),

  isActive: z.boolean().default(true),

  expiresAt: z.coerce.date().optional(),
});

export const createCouponSchema = couponSchema;

export const updateCouponSchema = couponSchema.partial();

export const validateCouponSchema = couponSchema.pick({
  code: true,
});

export type CreateCouponInput = z.infer<typeof createCouponSchema>;
export type UpdateCouponInput = z.infer<typeof updateCouponSchema>;

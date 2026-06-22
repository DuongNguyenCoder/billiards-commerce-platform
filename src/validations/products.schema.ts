import { z } from "zod";
import { ProductType } from "../../prisma/generated/prisma";

export const productSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Tên sản phẩm là bắt buộc")
    .max(255, "Tên sản phẩm quá dài"),

  type: z.nativeEnum(ProductType),

  price: z
    .number({ error: "Giá sản phẩm phải là số" })
    .int("Giá sản phẩm phải là số nguyên")
    .min(0, "Giá sản phẩm không hợp lệ"),

  stock: z
    .number({ error: "Số lượng phải là số" })
    .int("Phải là số nguyên")
    .min(0, "Số lượng không hợp lệ"),

  image: z
    .string()
    .trim()
    .url("Ảnh sản phẩm không hợp lệ")
    .optional()
    .or(z.literal("")),

  isActive: z.boolean().default(true),
});

export const createProductSchema = productSchema;

export const updateProductSchema = productSchema.partial();

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;

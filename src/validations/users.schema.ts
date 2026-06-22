import z from "zod";

export const userRoleSchema = z.enum(["ADMIN", "MANAGER"]);

export const createUserSchema = z
  .object({
    email: z.string().trim().email("Email không hợp lệ"),
    password: z.string().min(8, "Mật khẩu phải có ít nhất 8 ký tự"),
    role: userRoleSchema.optional(),
  })
  .strict();

export const updateUserSchema = createUserSchema.partial().strict();

export type CreateUserDTO = z.infer<typeof createUserSchema>;
export type UpdateUserDTO = z.infer<typeof updateUserSchema>;

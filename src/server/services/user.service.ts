import type { Role } from "@/../prisma/generated/prisma";
import { hashPassword } from "@/server/auth/password";
import { AppError } from "@/server/http/app-error";
import { userRepository } from "@/server/repositories/user.repository";
import type { CreateUserDTO, UpdateUserDTO } from "@/validations/users.schema";
import { PaginationQuery, UserListQuery } from "@/types/query.type";
import { convertLimitPageToTakeSkip } from "@/lib/pagination";
import { buildPagination } from "@/server/utils/pagination";

export const userService = {
  list: async ({
    filters,
    pagination,
  }: {
    filters?: UserListQuery;
    pagination?: PaginationQuery;
  }) => {
    const limit = pagination?.limit ?? 10;
    const page = pagination?.page ?? 1;

    const { take, skip } = convertLimitPageToTakeSkip({ limit, page });
    const orderBy = filters?.orderBy
      ? Object.entries(filters.orderBy).map(([key, direction]) => ({
          [key]: direction,
        }))
      : [{ createdAt: "desc" as const }];

    const [items, total] = await Promise.all([
      userRepository.findMany({ ...filters, orderBy }, { take, skip }),
      userRepository.count(filters),
    ]);

    return { items, pagination: buildPagination(total, take, skip) };
  },

  getById: async (id: string) => {
    const user = await userRepository.findById(id);
    if (!user) {
      throw new AppError("User not found", 404);
    }
    return user;
  },

  create: async (data: CreateUserDTO) => {
    const existing = await userRepository.findPublicByEmail(data.email);
    if (existing) {
      throw new AppError("Email already exists", 409);
    }

    const hashedPassword = await hashPassword(data.password);
    return userRepository.create({
      email: data.email,
      password: hashedPassword,
      role: data.role,
    });
  },

  update: async (id: string, data: UpdateUserDTO) => {
    const user = await userRepository.findById(id);
    if (!user) {
      throw new AppError("User not found", 404);
    }

    if (data.email && data.email !== user.email) {
      const existing = await userRepository.findPublicByEmail(data.email);
      if (existing) {
        throw new AppError("Email already exists", 409);
      }
    }

    const payload: {
      email?: string;
      role?: Role;
      password?: string;
    } = {
      email: data.email,
      role: data.role,
    };

    if (data.password) {
      payload.password = await hashPassword(data.password);
    }

    return userRepository.update(id, payload);
  },

  delete: async (id: string) => {
    const user = await userRepository.findById(id);
    if (!user) {
      throw new AppError("User not found", 404);
    }
    return userRepository.delete(id);
  },
};

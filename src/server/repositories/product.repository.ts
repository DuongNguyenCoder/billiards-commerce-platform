import { prisma } from "@/server/prisma";
import type { Prisma, ProductType } from "@/../prisma/generated/prisma";
import { CreateProductInput, UpdateProductInput } from "@/validations";

const publicProductSelect = {
  id: true,
  name: true,
  type: true,
  image: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
  price: true,
  stock: true,
} as const;

export const productRepository = {
  findById: (id: string) =>
    prisma.product.findUnique({
      where: { id },
      select: publicProductSelect,
    }),

  findMany: (
    filters?: {
      name?: string;
      isActive?: boolean;
      type?: ProductType;
      orderBy?: Prisma.ProductOrderByWithRelationInput[];
    },
    pagination?: { take?: number; skip?: number },
  ) =>
    prisma.product.findMany({
      where: {
        name: filters?.name
          ? { contains: filters.name, mode: "insensitive" }
          : undefined,
        isActive: filters?.isActive,
        type: filters?.type,
      },
      orderBy: filters?.orderBy ?? [{ createdAt: "desc" }],
      take: pagination?.take,
      skip: pagination?.skip,
      select: publicProductSelect,
    }),

  create: (data: CreateProductInput) =>
    prisma.product.create({
      data,
      select: publicProductSelect,
    }),

  update: (id: string, data: UpdateProductInput) =>
    prisma.product.update({
      where: { id },
      data,
      select: publicProductSelect,
    }),

  delete: (id: string) =>
    prisma.product.delete({
      where: { id },
      select: publicProductSelect,
    }),

  count: (where?: { name?: string; isActive?: boolean; type?: ProductType }) =>
    prisma.product.count({
      where: {
        name: where?.name
          ? { contains: where.name, mode: "insensitive" }
          : undefined,
        isActive: where?.isActive,
        type: where?.type,
      },
    }),
};

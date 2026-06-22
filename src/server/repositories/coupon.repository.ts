import { prisma } from "@/server/prisma";
import type { Prisma } from "@/../prisma/generated/prisma";
import { CreateCouponInput, UpdateCouponInput } from "@/validations";

const publicCouponSelect = {
  id: true,
  code: true,
  discount: true,
  quantity: true,
  usedCount: true,
  isActive: true,
  expiresAt: true,
  createdAt: true,
} as const;

export const couponRepository = {
  findById: (id: string) =>
    prisma.coupon.findUnique({
      where: { id },
      select: publicCouponSelect,
    }),

  findByCode: (code: string) =>
    prisma.coupon.findUnique({
      where: { code },
      select: publicCouponSelect,
    }),

  findMany: (
    filters?: {
      code?: string;
      isActive?: boolean;
      orderBy?: Prisma.CouponOrderByWithRelationInput[];
    },
    pagination?: { take?: number; skip?: number },
  ) =>
    prisma.coupon.findMany({
      where: {
        code: filters?.code
          ? { contains: filters.code, mode: "insensitive" }
          : undefined,
        isActive: filters?.isActive,
      },
      orderBy: filters?.orderBy ?? [{ createdAt: "desc" }],
      take: pagination?.take,
      skip: pagination?.skip,
      select: publicCouponSelect,
    }),

  create: (data: CreateCouponInput) =>
    prisma.coupon.create({
      data,
      select: publicCouponSelect,
    }),

  update: (id: string, data: UpdateCouponInput) =>
    prisma.coupon.update({
      where: { id },
      data,
      select: publicCouponSelect,
    }),

  delete: (id: string) =>
    prisma.coupon.delete({
      where: { id },
      select: publicCouponSelect,
    }),

  count: (where?: { code?: string; isActive?: boolean }) =>
    prisma.coupon.count({
      where: {
        code: where?.code
          ? { contains: where.code, mode: "insensitive" }
          : undefined,
        isActive: where?.isActive,
      },
    }),

  increaseUsedCount: (id: string) =>
    prisma.coupon.update({
      where: { id },
      data: {
        usedCount: {
          increment: 1,
        },
      },
      select: publicCouponSelect,
    }),
};

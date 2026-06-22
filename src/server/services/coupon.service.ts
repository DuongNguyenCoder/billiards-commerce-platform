import { AppError } from "@/server/http/app-error";
import { couponRepository } from "@/server/repositories/coupon.repository";
import { PaginationQuery, CouponListQuery } from "@/types/query.type";
import { convertLimitPageToTakeSkip } from "@/lib/pagination";
import { buildPagination } from "@/server/utils/pagination";
import type { CreateCouponInput, UpdateCouponInput } from "@/validations";

export const couponService = {
  list: async ({
    filters,
    pagination,
  }: {
    filters?: CouponListQuery;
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
      couponRepository.findMany(
        {
          ...filters,
          orderBy,
        },
        { take, skip },
      ),
      couponRepository.count(filters),
    ]);

    return {
      items,
      pagination: buildPagination(total, take, skip),
    };
  },

  getById: async (id: string) => {
    const coupon = await couponRepository.findById(id);

    if (!coupon) {
      throw new AppError("Coupon not found", 404);
    }

    return coupon;
  },

  getByCode: async (code: string) => {
    const coupon = await couponRepository.findByCode(code);

    if (!coupon) {
      throw new AppError("Coupon not found", 404);
    }

    return coupon;
  },

  create: async (data: CreateCouponInput) => {
    const existingCoupon = await couponRepository.findByCode(data.code);

    if (existingCoupon) {
      throw new AppError("Coupon code already exists", 409);
    }

    return couponRepository.create(data);
  },

  update: async (id: string, data: UpdateCouponInput) => {
    const coupon = await couponRepository.findById(id);

    if (!coupon) {
      throw new AppError("Coupon not found", 404);
    }

    if (data.code && data.code !== coupon.code) {
      const existingCoupon = await couponRepository.findByCode(data.code);

      if (existingCoupon) {
        throw new AppError("Coupon code already exists", 409);
      }
    }

    return couponRepository.update(id, data);
  },

  delete: async (id: string) => {
    const coupon = await couponRepository.findById(id);

    if (!coupon) {
      throw new AppError("Coupon not found", 404);
    }

    return couponRepository.delete(id);
  },

  validate: async (code: string) => {
    const coupon = await couponRepository.findByCode(code);

    if (!coupon) {
      throw new AppError("Coupon not found", 404);
    }

    if (!coupon.isActive) {
      throw new AppError("Coupon is inactive", 400);
    }

    if (coupon.expiresAt && coupon.expiresAt < new Date()) {
      throw new AppError("Coupon has expired", 400);
    }

    if (
      coupon.quantity !== null &&
      coupon.quantity !== undefined &&
      coupon.usedCount >= coupon.quantity
    ) {
      throw new AppError("Coupon usage limit exceeded", 400);
    }

    return coupon;
  },

  increaseUsedCount: async (id: string) => {
    const coupon = await couponRepository.findById(id);

    if (!coupon) {
      throw new AppError("Coupon not found", 404);
    }

    return couponRepository.increaseUsedCount(id);
  },
};

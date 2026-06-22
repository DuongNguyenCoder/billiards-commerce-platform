import type { NextRequest } from "next/server";
import { createCouponSchema } from "@/validations";
import { handleApiError, successResponse } from "@/server/http/api-response";
import { requireAdmin } from "@/lib/auth/guards";
import {
  getSearchValue,
  parseOrderByParams,
  parsePaginationParams,
} from "@/server/utils/list-query";
import { couponService } from "@/server/services/coupon.service";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();

    const searchParams = request.nextUrl.searchParams;
    const isActiveValue = getSearchValue(searchParams, "isActive");

    const filters = {
      code: getSearchValue(searchParams, "code"),
      isActive:
        isActiveValue !== undefined ? isActiveValue === "true" : undefined,
      orderBy: parseOrderByParams(searchParams, [
        "createdAt",
        "updatedAt",
        "code",
        "isActive",
      ]),
    };

    const result = await couponService.list({
      filters,
      pagination: parsePaginationParams(searchParams),
    });
    return successResponse("Orders retrieved successfully.", result, 200);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();

    const body = await request.json();
    const payload = createCouponSchema.parse(body);

    const result = await couponService.create(payload);

    return successResponse("Coupon created successfully.", result, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

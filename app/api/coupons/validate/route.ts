import type { NextRequest } from "next/server";
import { handleApiError, successResponse } from "@/server/http/api-response";
import { couponService } from "@/server/services/coupon.service";
import { validateCouponSchema } from "@/validations";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const payload = validateCouponSchema.parse(body);
    const code = payload.code;
    const result = await couponService.validate(code);

    return successResponse("Customer retrieved successfully.", result, 200);
  } catch (error) {
    return handleApiError(error);
  }
}

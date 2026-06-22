import { handleApiError, successResponse } from "@/server/http/api-response";
import { couponService } from "@/server/services/coupon.service";
import { NextRequest } from "next/server";

export const runtime = "nodejs";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const result = await couponService.increaseUsedCount(id);

    return successResponse("Used Coupon Successfully.", result, 200);
  } catch (error) {
    return handleApiError(error);
  }
}

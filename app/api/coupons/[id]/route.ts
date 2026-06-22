import type { NextRequest } from "next/server";
import {
  handleApiError,
  successResponse,
  emptySuccessResponse,
} from "@/server/http/api-response";
import { requireAdmin } from "@/lib/auth/guards";
import { couponService } from "@/server/services/coupon.service";
import { updateCouponSchema } from "@/validations";

export const runtime = "nodejs";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireAdmin();

    const { id } = await params;
    const result = await couponService.getById(id);

    return successResponse("Coupon retrieved successfully.", result, 200);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireAdmin();

    const { id } = await params;
    const body = await request.json();
    const payload = updateCouponSchema.parse(body);
    const result = await couponService.update(id, payload);

    return successResponse("Coupon updated successfully.", result, 200);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireAdmin();

    const { id } = await params;
    await couponService.delete(id);

    return emptySuccessResponse("Coupon deleted successfully.", 200);
  } catch (error) {
    return handleApiError(error);
  }
}

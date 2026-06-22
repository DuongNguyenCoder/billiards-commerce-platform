import type { NextRequest } from "next/server";
import { orderService } from "@/server/services/order.service";
import { updateOrderSchema } from "@/validations";
import {
  handleApiError,
  successResponse,
  emptySuccessResponse,
} from "@/server/http/api-response";
import { requireAdmin } from "@/lib/auth/guards";

export const runtime = "nodejs";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireAdmin();

    const { id } = await params;
    const result = await orderService.getById(id);

    return successResponse("Order retrieved successfully.", result, 200);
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
    const payload = updateOrderSchema.parse(body);
    const result = await orderService.update(id, payload);

    return successResponse("Order updated successfully.", result, 200);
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
    await orderService.delete(id);

    return emptySuccessResponse("Order deleted successfully.", 200);
  } catch (error) {
    return handleApiError(error);
  }
}

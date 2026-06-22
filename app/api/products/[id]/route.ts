import type { NextRequest } from "next/server";
import {
  handleApiError,
  successResponse,
  emptySuccessResponse,
} from "@/server/http/api-response";
import { requireAdmin } from "@/lib/auth/guards";
import { productService } from "@/server/services/product.service";
import { updateProductSchema } from "@/validations";

export const runtime = "nodejs";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireAdmin();

    const { id } = await params;
    const result = await productService.getById(id);

    return successResponse("Product retrieved successfully.", result, 200);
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
    const payload = updateProductSchema.parse(body);
    const result = await productService.update(id, payload);

    return successResponse("Product updated successfully.", result, 200);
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
    await productService.delete(id);

    return emptySuccessResponse("Product deleted successfully.", 200);
  } catch (error) {
    return handleApiError(error);
  }
}

import type { NextRequest } from "next/server";
import { customerService } from "@/server/services/customer.service";
import { updateCustomerSchema } from "@/validations";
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
    const result = await customerService.getById(id);

    return successResponse("Customer retrieved successfully.", result, 200);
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
    const payload = updateCustomerSchema.parse(body);
    const result = await customerService.update(id, payload);

    return successResponse("Customer updated successfully.", result, 200);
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
    await customerService.delete(id);

    return emptySuccessResponse("Customer deleted successfully.", 200);
  } catch (error) {
    return handleApiError(error);
  }
}

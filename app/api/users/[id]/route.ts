import type { NextRequest } from "next/server";
import { userService } from "@/server/services/user.service";
import { updateUserSchema } from "@/validations";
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
    const result = await userService.getById(id);

    return successResponse("User retrieved successfully.", result, 200);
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
    const payload = updateUserSchema.parse(body);
    const result = await userService.update(id, payload);

    return successResponse("User updated successfully.", result, 200);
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
    await userService.delete(id);

    return emptySuccessResponse("User deleted successfully.", 200);
  } catch (error) {
    return handleApiError(error);
  }
}

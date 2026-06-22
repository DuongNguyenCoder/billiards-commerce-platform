import type { NextRequest } from "next/server";
import { userService } from "@/server/services/user.service";
import { createUserSchema } from "@/validations";
import { handleApiError, successResponse } from "@/server/http/api-response";
import { requireAdmin } from "@/lib/auth/guards";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();

    const searchParams = request.nextUrl.searchParams;
    const page = searchParams.get("page");
    const limit = searchParams.get("limit");

    const pagination = {
      page: page ? parseInt(page, 10) : undefined,
      limit: limit ? parseInt(limit, 10) : undefined,
    };

    const result = await userService.list({ pagination });
    return successResponse("Users retrieved successfully.", result, 200);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();

    const body = await request.json();
    const payload = createUserSchema.parse(body);
    const result = await userService.create(payload);

    return successResponse("User created successfully.", result, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

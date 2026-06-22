import type { NextRequest } from "next/server";
import { userService } from "@/server/services/user.service";
import { createUserSchema } from "@/validations";
import { handleApiError, successResponse } from "@/server/http/api-response";
import { requireAdmin } from "@/lib/auth/guards";
import {
  getSearchValue,
  parseOrderByParams,
  parsePaginationParams,
} from "@/server/utils/list-query";
import { DbRole } from "@/types";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();

    const searchParams = request.nextUrl.searchParams;
    const role = getSearchValue(searchParams, "role") as DbRole;

    const filters = {
      name: getSearchValue(searchParams, "name"),
      email: getSearchValue(searchParams, "email"),
      role: role ? role : undefined,
      orderBy: parseOrderByParams(searchParams, ["createdAt", "updatedAt"]),
    };

    const result = await userService.list({
      filters,
      pagination: parsePaginationParams(searchParams),
    });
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

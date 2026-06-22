import type { NextRequest } from "next/server";
import { customerService } from "@/server/services/customer.service";
import { createCustomerSchema } from "@/validations";
import { handleApiError, successResponse } from "@/server/http/api-response";
import { requireAdmin } from "@/lib/auth/guards";
import {
  getSearchValue,
  parseOrderByParams,
  parsePaginationParams,
} from "@/server/utils/list-query";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();

    const searchParams = request.nextUrl.searchParams;
    const filters = {
      fullName: getSearchValue(searchParams, "fullName"),
      phone: getSearchValue(searchParams, "phone"),
      email: getSearchValue(searchParams, "email"),
      orderBy: parseOrderByParams(searchParams, [
        "createdAt",
        "updatedAt",
        "fullName",
        "phone",
        "email",
      ]),
    };

    const result = await customerService.list({
      filters,
      pagination: parsePaginationParams(searchParams),
    });
    return successResponse("Customers retrieved successfully.", result, 200);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();

    const body = await request.json();
    const payload = createCustomerSchema.parse(body);
    const result = await customerService.create(payload);

    return successResponse("Customer created successfully.", result, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

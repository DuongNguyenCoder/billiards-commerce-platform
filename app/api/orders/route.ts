import type { NextRequest } from "next/server";
import { orderService } from "@/server/services/order.service";
import { createOrderSchema } from "@/validations";
import { handleApiError, successResponse } from "@/server/http/api-response";
import { requireAdmin } from "@/lib/auth/guards";
import type { DbOrderStatus } from "@/types/database";
import {
  getSearchValue,
  parseOrderByParams,
  parsePaginationParams,
} from "@/server/utils/list-query";

export const runtime = "nodejs";
const orderStatuses = new Set<DbOrderStatus>(["PENDING", "PROCESSED"]);

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();

    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get("status") as DbOrderStatus | null;

    const filters = {
      customerId: getSearchValue(searchParams, "customerId"),
      fullName: getSearchValue(searchParams, "fullName"),
      phone: getSearchValue(searchParams, "phone"),
      email: getSearchValue(searchParams, "email"),
      status: status && orderStatuses.has(status) ? status : undefined,
      item: getSearchValue(searchParams, "item"),
      orderBy: parseOrderByParams(searchParams, [
        "createdAt",
        "updatedAt",
        "fullName",
        "phone",
        "email",
        "status",
      ]),
    };

    const result = await orderService.list({
      filters,
      pagination: parsePaginationParams(searchParams),
    });
    return successResponse("Orders retrieved successfully.", result, 200);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    // await requireAdmin();

    const body = await request.json();
    const payload = createOrderSchema.parse(body);

    // If customerId is not provided, create customer from order data
    let result;
    if (payload.customerId) {
      result = await orderService.create(payload);
    } else {
      result = await orderService.createWithCustomerFromSubmission(payload);
    }

    return successResponse("Order created successfully.", result, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

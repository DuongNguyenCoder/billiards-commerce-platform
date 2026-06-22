import type { NextRequest } from "next/server";
import { createProductSchema } from "@/validations";
import { handleApiError, successResponse } from "@/server/http/api-response";
import { requireAdmin } from "@/lib/auth/guards";
import type { DbProductType } from "@/types/database";
import {
  getSearchValue,
  parseOrderByParams,
  parsePaginationParams,
} from "@/server/utils/list-query";
import { productService } from "@/server/services/product.service";

export const runtime = "nodejs";
const productTypes = new Set<DbProductType>([
  "FULL_CUE",
  "BUTT",
  "SHAFT",
  "ACCESSORY",
]);

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const type = searchParams.get("type") as DbProductType;
    const isActiveValue = getSearchValue(searchParams, "isActive");

    const filters = {
      name: getSearchValue(searchParams, "name"),
      isActive:
        isActiveValue !== undefined ? isActiveValue === "true" : undefined,
      type: type && productTypes.has(type) ? type : undefined,
      orderBy: parseOrderByParams(searchParams, [
        "createdAt",
        "updatedAt",
        "type",
        "isActive",
      ]),
    };

    const result = await productService.list({
      filters,
      pagination: parsePaginationParams(searchParams),
    });
    return successResponse("Products retrieved successfully.", result, 200);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();

    const body = await request.json();
    const payload = createProductSchema.parse(body);

    const result = await productService.create(payload);

    return successResponse("Product created successfully.", result, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

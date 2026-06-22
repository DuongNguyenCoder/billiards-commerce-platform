import { getAccessTokenCookie } from "@/server/auth/cookies";
import { handleApiError, successResponse } from "@/server/http/api-response";
import { authService } from "@/server/services/auth.service";
import type { NextRequest } from "next/server";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const session = await authService.getSession(getAccessTokenCookie(request));

    return successResponse("Authenticated user retrieved.", session);
  } catch (error) {
    return handleApiError(error);
  }
}

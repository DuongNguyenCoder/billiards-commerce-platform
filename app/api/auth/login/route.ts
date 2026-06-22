import type { NextRequest } from "next/server";
import { loginSchema } from "@/validations";
import { authService } from "@/server/services/auth.service";
import { handleApiError, successResponse } from "@/server/http/api-response";
import { setAccessTokenCookie } from "@/server/auth/cookies";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const payload = loginSchema.parse(body);
    const result = await authService.login(payload);
    const response = successResponse(
      "Login completed successfully.",
      result.session,
    );

    return setAccessTokenCookie(response, result.accessToken);
  } catch (error) {
    return handleApiError(error);
  }
}

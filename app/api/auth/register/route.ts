import type { NextRequest } from "next/server";
import { authService } from "@/server/services/auth.service";
import { registerSchema } from "@/validations";
import { handleApiError, successResponse } from "@/server/http/api-response";
import { setAccessTokenCookie } from "@/server/auth/cookies";
import { requireAdmin } from "@/lib/auth/guards";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  await requireAdmin();
  try {
    console.log("Success 1");
    const body = await request.json();
    const payload = registerSchema.parse(body);
    const result = await authService.register(payload);
    console.log("Success 2");
    const response = successResponse(
      "Registration completed successfully.",
      result.session,
      201,
    );
    console.log("Success 3");

    return setAccessTokenCookie(response, result.accessToken);
  } catch (error) {
    console.log("FAIL");
    return handleApiError(error);
  }
}

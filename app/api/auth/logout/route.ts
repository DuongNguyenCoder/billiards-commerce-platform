import { clearAccessTokenCookie } from "@/server/auth/cookies";
import { emptySuccessResponse } from "@/server/http/api-response";

export const runtime = "nodejs";

export const POST = () => {
  const response = emptySuccessResponse("Logout completed successfully.");

  return clearAccessTokenCookie(response);
};

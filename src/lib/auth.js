import { NextResponse } from "next/server";

/**
 * Verifies the x-api-key header against process.env.API_SECRET_KEY.
 * If API_SECRET_KEY is not configured in the environment, requests are allowed
 * (useful for local development), otherwise a valid key is required.
 */
export function verifyApiKey(request) {
  const secret = process.env.API_SECRET_KEY;
  if (!secret) return null;

  const provided = request.headers.get("x-api-key");
  if (!provided || provided !== secret) {
    return NextResponse.json(
      { success: false, error: "Unauthorized: Invalid or missing API key" },
      { status: 401 }
    );
  }

  return null;
}

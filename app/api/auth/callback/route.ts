import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { getOAuth2Client } from "@/lib/google";

const ACCESS_COOKIE = "google_access_token";
const REFRESH_COOKIE = "google_refresh_token";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const error = request.nextUrl.searchParams.get("error");

  if (error || !code) {
    return NextResponse.redirect(new URL("/?error=auth", request.url));
  }

  try {
    const oauth2Client = getOAuth2Client();
    const { tokens } = await oauth2Client.getToken(code);

    if (!tokens.access_token) {
      return NextResponse.redirect(new URL("/?error=auth", request.url));
    }

    const cookieStore = await cookies();
    const secure = process.env.NODE_ENV === "production";

    cookieStore.set(ACCESS_COOKIE, tokens.access_token, {
      httpOnly: true,
      secure,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60,
    });

    if (tokens.refresh_token) {
      cookieStore.set(REFRESH_COOKIE, tokens.refresh_token, {
        httpOnly: true,
        secure,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });
    }

    return NextResponse.redirect(new URL("/?success=1", request.url));
  } catch {
    return NextResponse.redirect(new URL("/?error=auth", request.url));
  }
}

import { NextResponse } from "next/server";
import { DRIVE_SCOPE, getOAuth2Client } from "@/lib/google";

export async function GET() {
  try {
    const oauth2Client = getOAuth2Client();
    const authUrl = oauth2Client.generateAuthUrl({
      access_type: "offline",
      prompt: "consent",
      scope: [DRIVE_SCOPE],
    });

    return NextResponse.redirect(authUrl);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to start Google auth.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

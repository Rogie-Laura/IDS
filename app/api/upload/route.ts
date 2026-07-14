import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getDriveClient, getOAuth2Client } from "@/lib/google";

const ACCESS_COOKIE = "google_access_token";
const REFRESH_COOKIE = "google_refresh_token";

async function getValidAccessToken() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(ACCESS_COOKIE)?.value;
  const refreshToken = cookieStore.get(REFRESH_COOKIE)?.value;

  if (!accessToken) {
    return null;
  }

  const oauth2Client = getOAuth2Client();
  oauth2Client.setCredentials({
    access_token: accessToken,
    refresh_token: refreshToken,
  });

  try {
    const tokenInfo = await oauth2Client.getAccessToken();
    const latestToken = tokenInfo.token ?? accessToken;

    if (latestToken !== accessToken) {
      cookieStore.set(ACCESS_COOKIE, latestToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60,
      });
    }

    return { accessToken: latestToken, refreshToken };
  } catch {
    if (!refreshToken) {
      return null;
    }

    try {
      const { credentials } = await oauth2Client.refreshAccessToken();
      if (!credentials.access_token) {
        return null;
      }

      cookieStore.set(ACCESS_COOKIE, credentials.access_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60,
      });

      return {
        accessToken: credentials.access_token,
        refreshToken: credentials.refresh_token ?? refreshToken,
      };
    } catch {
      return null;
    }
  }
}

export async function POST(request: Request) {
  const auth = await getValidAccessToken();

  if (!auth) {
    return NextResponse.json(
      { error: "Hindi ka pa naka-connect sa Google Drive." },
      { status: 401 }
    );
  }

  const body = (await request.json()) as { content?: string };
  const content = body.content?.trim();

  if (!content) {
    return NextResponse.json(
      { error: "Walang laman ang textbox." },
      { status: 400 }
    );
  }

  try {
    const drive = getDriveClient(auth.accessToken, auth.refreshToken);
    const fileName = `IDS_${new Date().toISOString().replace(/[:.]/g, "-")}.txt`;

    const file = await drive.files.create({
      requestBody: {
        name: fileName,
        mimeType: "text/plain",
      },
      media: {
        mimeType: "text/plain",
        body: content,
      },
      fields: "id,name",
    });

    const fileId = file.data.id;
    if (!fileId) {
      throw new Error("Walang file ID na nabalik mula sa Google Drive.");
    }

    return NextResponse.json({
      name: file.data.name ?? fileName,
      id: fileId,
      url: `https://drive.google.com/file/d/${fileId}/view`,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Upload failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

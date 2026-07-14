import { cookies } from "next/headers";
import Link from "next/link";
import { UploadForm } from "@/components/UploadForm";

type PageProps = {
  searchParams: Promise<{
    success?: string;
    error?: string;
  }>;
};

export default async function HomePage({ searchParams }: PageProps) {
  const params = await searchParams;
  const cookieStore = await cookies();
  const isConnected = Boolean(cookieStore.get("google_access_token")?.value);

  const hasGoogleEnv =
    Boolean(process.env.GOOGLE_CLIENT_ID) &&
    Boolean(process.env.GOOGLE_CLIENT_SECRET) &&
    Boolean(process.env.GOOGLE_REDIRECT_URI);

  return (
    <main className="container">
      <h1>IDS - Send to Google Drive</h1>

      {params.success === "1" && (
        <div className="note success">Na-connect na ang Google Drive mo!</div>
      )}

      {params.error === "auth" && (
        <div className="note error">May problema sa pag-connect. Subukan ulit.</div>
      )}

      {!hasGoogleEnv ? (
        <div className="note error">
          <strong>Missing environment variables.</strong>
          <br />
          <br />
          Kailangan mo ng <code>GOOGLE_CLIENT_ID</code>,{" "}
          <code>GOOGLE_CLIENT_SECRET</code>, at <code>GOOGLE_REDIRECT_URI</code>{" "}
          sa <code>.env.local</code> o sa Vercel env settings.
        </div>
      ) : null}

      <UploadForm isConnected={isConnected} />

      {hasGoogleEnv && !isConnected && (
        <Link href="/api/auth/google" className="btn-connect connect-secondary">
          Connect to Google Drive
        </Link>
      )}

      {hasGoogleEnv && isConnected && (
        <div className="note success connected-status">
          Google Drive: Connected
        </div>
      )}

      <div className="note small">
        <strong>Stack:</strong> Next.js + Vercel
        <br />
        <strong>Local:</strong> <code>npm install</code> then <code>npm run dev</code>
        <br />
        <strong>Redirect URI (local):</strong>{" "}
        <code>http://localhost:3000/api/auth/callback</code>
      </div>
    </main>
  );
}

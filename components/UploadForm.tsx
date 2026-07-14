"use client";

import { FormEvent, useState } from "react";

type UploadResult = {
  name: string;
  id: string;
  url: string;
};

type UploadFormProps = {
  isConnected: boolean;
};

export function UploadForm({ isConnected }: UploadFormProps) {
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<UploadResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    if (!isConnected) {
      setError("Preview mode lang — i-connect muna ang Google Drive bago mag-send.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });

      const data = (await response.json()) as UploadResult & { error?: string };

      if (!response.ok) {
        throw new Error(data.error ?? "Upload failed.");
      }

      setResult(data);
      setContent("");
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "May error sa upload."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit}>
        <label htmlFor="content">Text na ipapadala sa Google Drive:</label>
        <input
          type="text"
          id="content"
          name="content"
          placeholder="Type your text here..."
          value={content}
          onChange={(event) => setContent(event.target.value)}
        />
        <button type="submit" disabled={loading}>
          {loading ? "Sending..." : "Send to Google Drive"}
        </button>
      </form>

      {!isConnected && (
        <div className="note">
          Preview mode: makikita mo na ang buong interface. Para talagang
          mapunta sa Drive, i-connect muna ang Google account mo.
        </div>
      )}

      {result && (
        <div className="note success">
          <strong>Na-upload na sa Google Drive!</strong>
          <br />
          <br />
          File: {result.name}
          <br />
          <a href={result.url} target="_blank" rel="noreferrer">
            Buksan sa Drive
          </a>
        </div>
      )}

      {error && <div className="note error">{error}</div>}
    </>
  );
}

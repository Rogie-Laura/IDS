"use client";

import { FormEvent, useState } from "react";

type UploadResult = {
  name: string;
  id: string;
  url: string;
};

export function UploadForm() {
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<UploadResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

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

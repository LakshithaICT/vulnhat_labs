import { useEffect, useState } from "react";
import { api, ApiError } from "../lib/api";
import { renderMarkdown } from "../lib/markdown";
import type { Writeup } from "../lib/types";
import { useAuth } from "../lib/auth";

interface Props {
  challengeId: string;
}

export default function WriteupSection({ challengeId }: Props) {
  const { user } = useAuth();
  const [writeups, setWriteups] = useState<Writeup[]>([]);
  const [content, setContent] = useState("");
  const [publish, setPublish] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function load() {
    api.get<Writeup[]>(`/writeups?challenge_id=${challengeId}`).then(setWriteups).catch(() => {});
  }
  useEffect(load, [challengeId]);

  const mine = writeups.find((w) => w.user_id === user?.id);
  const others = writeups.filter((w) => w.user_id !== user?.id && w.is_published);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api.post("/writeups", { challenge_id: challengeId, content_md: content, is_published: publish });
      setContent("");
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to save writeup");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-8 border-t border-border pt-6">
      <h2 className="text-sm font-medium uppercase tracking-wide text-text-muted">Writeups</h2>

      <form onSubmit={handleSubmit} className="mt-3 flex flex-col gap-2">
        <textarea
          className="vh-input min-h-[100px] text-sm"
          placeholder={mine ? "Update your writeup…" : "Share how you solved it (markdown supported)…"}
          value={content || mine?.content_md || ""}
          onChange={(e) => setContent(e.target.value)}
        />
        <label className="flex items-center gap-2 text-xs text-text-dim">
          <input type="checkbox" checked={publish} onChange={(e) => setPublish(e.target.checked)} />
          Publish (visible to others who solved this)
        </label>
        {error && <p className="text-sm text-danger">{error}</p>}
        <button className="vh-btn self-start" type="submit" disabled={busy}>
          {busy ? "Saving…" : mine ? "Update writeup" : "Submit writeup"}
        </button>
      </form>

      {others.length > 0 && (
        <div className="mt-6 flex flex-col gap-4">
          {others.map((w) => (
            <article
              key={w.id}
              className="prose prose-invert prose-sm max-w-none rounded-md border border-border bg-surface p-4"
              dangerouslySetInnerHTML={{ __html: renderMarkdown(w.content_md) }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

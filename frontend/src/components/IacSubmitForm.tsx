import { useEffect, useState } from "react";
import { api, ApiError } from "../lib/api";
import type { ChallengeDetail } from "../lib/types";

interface CheckResult {
  passed: boolean;
  check_name: string;
}

interface SubmissionResult {
  is_correct: boolean;
  points_awarded: number;
  detail: Record<string, CheckResult> | null;
  message?: string | null;
}

interface Props {
  challenge: ChallengeDetail;
  onSolved: () => void;
}

export default function IacSubmitForm({ challenge, onSolved }: Props) {
  const [content, setContent] = useState("");
  const [result, setResult] = useState<SubmissionResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const templateAttachment = challenge.attachments.find((a) => a.filename.endsWith(".tf"));
    if (templateAttachment) {
      fetch(templateAttachment.url, { credentials: "include" })
        .then((r) => r.text())
        .then(setContent)
        .catch(() => {});
    }
  }, [challenge]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const res = await api.post<SubmissionResult>(`/challenges/${challenge.slug}/submit`, { value: content });
      setResult(res);
      if (res.is_correct) onSolved();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Submission failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <label className="text-sm font-medium text-text-dim">
        Edit the submitted <code className="font-mono">.tf</code>
      </label>
      <textarea
        className="vh-terminal min-h-[320px] w-full p-3 font-mono text-xs leading-relaxed
          placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent-tint"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        spellCheck={false}
      />
      <button className="vh-btn-solid self-start" type="submit" disabled={busy || !content}>
        {busy ? "Running checkov…" : "Submit for grading"}
      </button>

      {error && <p className="text-sm text-danger">{error}</p>}

      {result && (
        <div className="vh-card p-3">
          <p className={`text-sm font-medium ${result.is_correct ? "text-success" : "text-danger"}`}>
            {result.is_correct ? `All required checks passed — +${result.points_awarded} pts` : "Some required checks still fail."}
          </p>
          {result.detail && (
            <ul className="mt-2 flex flex-col gap-1">
              {Object.entries(result.detail).map(([checkId, r]) => (
                <li key={checkId} className="font-mono text-xs">
                  <span className={r.passed ? "text-success" : "text-danger"}>{r.passed ? "✅" : "❌"}</span>{" "}
                  <span className="text-text-dim">{checkId}</span>
                  {r.check_name && <span className="text-text-dim"> — {r.check_name}</span>}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </form>
  );
}

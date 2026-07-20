import { useState } from "react";
import { api, ApiError } from "../lib/api";
import type { ChallengeDetail } from "../lib/types";

interface SubmissionResult {
  is_correct: boolean;
  points_awarded: number;
  detail?: string;
}

interface Props {
  challenge: ChallengeDetail;
  onSolved: () => void;
}

export default function FlagSubmitForm({ challenge, onSolved }: Props) {
  const [value, setValue] = useState("");
  const [result, setResult] = useState<SubmissionResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const res = await api.post<SubmissionResult>(`/challenges/${challenge.slug}/submit`, { value });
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
      <label className="text-sm font-medium text-text-dim">Flag</label>
      <div className="flex gap-2">
        <input
          className="vh-input flex-1 font-mono"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="VULNHAT{...}"
          autoComplete="off"
        />
        <button className="vh-btn-solid" type="submit" disabled={busy || !value}>
          {busy ? "Checking…" : "Submit"}
        </button>
      </div>
      {result && (
        <p className={`text-sm font-medium ${result.is_correct ? "text-success" : "text-danger"}`}>
          {result.is_correct ? `Correct — +${result.points_awarded} pts` : "Incorrect flag."}
        </p>
      )}
      {error && <p className="text-sm text-danger">{error}</p>}
    </form>
  );
}

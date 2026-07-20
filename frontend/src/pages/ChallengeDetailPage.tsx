import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, ApiError } from "../lib/api";
import { renderMarkdown } from "../lib/markdown";
import type { ChallengeDetail } from "../lib/types";
import { useAuth } from "../lib/auth";
import FlagSubmitForm from "../components/FlagSubmitForm";
import IacSubmitForm from "../components/IacSubmitForm";
import LabPanel from "../components/LabPanel";
import WriteupSection from "../components/WriteupSection";

export default function ChallengeDetailPage() {
  const { slug } = useParams();
  const { user } = useAuth();
  const [challenge, setChallenge] = useState<ChallengeDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [revealedHints, setRevealedHints] = useState<number[]>([]);

  function load() {
    if (!slug) return;
    api
      .get<ChallengeDetail>(`/challenges/${slug}`)
      .then(setChallenge)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Failed to load challenge"));
  }

  useEffect(load, [slug]);

  if (error) return <div className="mx-auto max-w-4xl px-4 py-10 text-danger">{error}</div>;
  if (!challenge) return <div className="mx-auto max-w-4xl px-4 py-10 text-text-dim">Loading…</div>;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <Link to="/challenges" className="text-xs text-text-dim hover:text-accent">
        &larr; back to challenges
      </Link>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <span
          className={`vh-badge ${
            challenge.category === "red" ? "bg-danger-bg text-danger" : "bg-info-bg text-info"
          }`}
        >
          {challenge.category === "red" ? "Red Team" : "Blue Team"}
        </span>
        <span className="vh-badge bg-surface text-text-dim">{challenge.difficulty}</span>
        <span className="text-sm text-text-dim">{challenge.points_base} pts</span>
        {challenge.solved && <span className="vh-badge bg-success-bg text-success">Solved</span>}
      </div>

      <h1 className="mt-2 text-2xl font-semibold text-text">{challenge.title}</h1>

      <article
        className="prose prose-invert prose-sm mt-6 max-w-none prose-headings:font-semibold prose-headings:text-text prose-a:text-accent prose-code:font-mono prose-code:text-text"
        dangerouslySetInnerHTML={{ __html: renderMarkdown(challenge.description_md ?? "") }}
      />

      {challenge.hints.length > 0 && (
        <div className="mt-6">
          <h2 className="text-sm font-medium uppercase tracking-wide text-text-muted">Hints</h2>
          <div className="mt-2 flex flex-col gap-2">
            {challenge.hints.map((hint, i) => (
              <div key={i} className="vh-card p-3">
                {revealedHints.includes(i) ? (
                  <p className="text-sm text-text">{hint.text}</p>
                ) : (
                  <button
                    className="text-sm text-text-dim hover:text-accent"
                    onClick={() => setRevealedHints((r) => [...r, i])}
                  >
                    Reveal hint ({hint.point_cost} pts) &rarr;
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {challenge.attachments.length > 0 && (
        <div className="mt-6">
          <h2 className="text-sm font-medium uppercase tracking-wide text-text-muted">Attachments</h2>
          <ul className="mt-2 flex flex-col gap-1">
            {challenge.attachments.map((a) => (
              <li key={a.filename}>
                <a href={a.url} className="font-mono text-sm text-accent hover:underline" download>
                  {a.filename}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-8 border-t border-border pt-6">
        {!user ? (
          <p className="text-sm text-text-dim">
            <Link to="/login" className="text-accent hover:underline">
              Sign in
            </Link>{" "}
            to submit a solution.
          </p>
        ) : challenge.solved ? (
          <p className="text-sm font-medium text-success">You've solved this challenge.</p>
        ) : challenge.requires_lab ? (
          <LabPanel challenge={challenge} onSolved={load} />
        ) : challenge.grading_method === "checkov" ? (
          <IacSubmitForm challenge={challenge} onSolved={load} />
        ) : (
          <FlagSubmitForm challenge={challenge} onSolved={load} />
        )}
      </div>

      {user && challenge.solved && <WriteupSection challengeId={challenge.id} />}
    </div>
  );
}

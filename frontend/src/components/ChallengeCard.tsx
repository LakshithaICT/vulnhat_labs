import { Link } from "react-router-dom";
import type { ChallengeSummary } from "../lib/types";

const difficultyColor: Record<string, string> = {
  easy: "text-success",
  medium: "text-warn",
  hard: "text-danger",
  insane: "text-danger",
};

interface Props {
  challenge: ChallengeSummary;
}

export function ChallengeCard({ challenge }: Props) {
  if (challenge.is_coming_soon) {
    return <ComingSoonCard title={challenge.title} category={challenge.category} />;
  }

  return (
    <Link
      to={`/challenges/${challenge.slug}`}
      className="vh-card group flex flex-col gap-3 p-4 transition-colors hover:border-accent hover:shadow-elevated"
    >
      <div className="flex items-start justify-between">
        <span
          className={`vh-badge ${
            challenge.category === "red" ? "bg-danger-bg text-danger" : "bg-info-bg text-info"
          }`}
        >
          {challenge.category === "red" ? "Red Team" : "Blue Team"}
        </span>
        {challenge.solved && <span className="vh-badge bg-success-bg text-success">Solved</span>}
      </div>

      <h3 className="text-base font-semibold text-text group-hover:text-accent">{challenge.title}</h3>

      <div className="mt-auto flex items-center justify-between text-xs">
        <span className={`font-medium uppercase ${difficultyColor[challenge.difficulty] ?? "text-text-dim"}`}>
          {challenge.difficulty}
        </span>
        <span className="text-text-dim">{challenge.points_base} pts</span>
      </div>

      {challenge.tags.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {challenge.tags.map((tag) => (
            <span key={tag} className="rounded bg-surface px-1.5 py-0.5 text-[11px] text-text-dim">
              {tag}
            </span>
          ))}
        </div>
      )}
    </Link>
  );
}

export function ComingSoonCard({ title, category }: { title: string; category?: "red" | "blue" }) {
  return (
    <div className="vh-card relative flex flex-col gap-3 p-4 opacity-70">
      <div className="flex items-start justify-between">
        {category && (
          <span className={`vh-badge ${category === "red" ? "bg-danger-bg text-danger" : "bg-info-bg text-info"}`}>
            {category === "red" ? "Red Team" : "Blue Team"}
          </span>
        )}
        <span className="vh-badge bg-warn-bg text-warn">Coming Soon</span>
      </div>
      <h3 className="text-base font-semibold text-text-dim">{title}</h3>
      <p className="text-xs text-text-muted">Not yet available.</p>
    </div>
  );
}

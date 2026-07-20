import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, ApiError } from "../lib/api";
import type { Profile } from "../lib/types";

export default function ProfilePage() {
  const { userId } = useParams();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) return;
    api
      .get<Profile>(`/users/${userId}/profile`)
      .then(setProfile)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Failed to load profile"));
  }, [userId]);

  if (error) return <div className="mx-auto max-w-4xl px-4 py-10 text-danger">{error}</div>;
  if (!profile) return <div className="mx-auto max-w-4xl px-4 py-10 text-text-dim">Loading…</div>;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-2xl font-semibold text-text">{profile.display_name ?? profile.email}</h1>
      <div className="mt-2 flex gap-6 text-sm">
        <span className="font-medium text-accent">{profile.total_points} pts</span>
        <span className="text-text-dim">{profile.solve_count} solves</span>
      </div>

      <h2 className="mt-8 text-sm font-medium uppercase tracking-wide text-text-muted">Solved Challenges</h2>
      {profile.solved.length === 0 ? (
        <p className="mt-2 text-sm text-text-dim">No solves yet.</p>
      ) : (
        <div className="mt-3 flex flex-col gap-2">
          {profile.solved.map((s) => (
            <Link
              key={s.slug}
              to={`/challenges/${s.slug}`}
              className="vh-card flex items-center justify-between p-3 hover:border-accent"
            >
              <div className="flex items-center gap-3">
                <span
                  className={`vh-badge ${
                    s.category === "red" ? "bg-danger-bg text-danger" : "bg-info-bg text-info"
                  }`}
                >
                  {s.category}
                </span>
                <span className="text-sm text-text">{s.title}</span>
              </div>
              <span className="text-xs text-text-dim">+{s.points_awarded} pts</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

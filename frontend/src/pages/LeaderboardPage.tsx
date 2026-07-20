import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, ApiError } from "../lib/api";
import type { LeaderboardRow } from "../lib/types";

export default function LeaderboardPage() {
  const [rows, setRows] = useState<LeaderboardRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<LeaderboardRow[]>("/leaderboard")
      .then(setRows)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Failed to load leaderboard"));
  }, []);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-2xl font-semibold text-text">Leaderboard</h1>
      <p className="mt-1 text-sm text-text-dim">Current season standings.</p>

      {error && <p className="mt-4 text-sm text-danger">{error}</p>}
      {rows === null && !error && <p className="mt-4 text-sm text-text-dim">Loading…</p>}
      {rows && rows.length === 0 && <p className="mt-4 text-sm text-text-dim">No solves yet — be the first.</p>}

      {rows && rows.length > 0 && (
        <table className="mt-6 w-full text-left text-sm">
          <thead className="text-text-muted">
            <tr className="border-b border-border">
              <th className="py-2 pr-4 font-medium">Rank</th>
              <th className="py-2 pr-4 font-medium">Player</th>
              <th className="py-2 pr-4 font-medium">Points</th>
              <th className="py-2 pr-4 font-medium">Solves</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.user_id} className="border-b border-border/60">
                <td className="py-2 pr-4 text-text-dim">
                  {r.rank === 1 ? "🥇" : r.rank === 2 ? "🥈" : r.rank === 3 ? "🥉" : r.rank}
                </td>
                <td className="py-2 pr-4">
                  <Link to={`/profile/${r.user_id}`} className="text-text hover:text-accent">
                    {r.display_name ?? r.email}
                  </Link>
                </td>
                <td className="py-2 pr-4 font-medium text-accent">{r.total_points}</td>
                <td className="py-2 pr-4 text-text-dim">{r.solve_count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

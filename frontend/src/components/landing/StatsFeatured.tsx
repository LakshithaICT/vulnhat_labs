import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../lib/api";
import type { ChallengeSummary, LeaderboardRow } from "../../lib/types";
import { ChallengeCard } from "../ChallengeCard";
import { Reveal } from "../motion/Reveal";
import CountUp from "../motion/CountUp";

export default function StatsFeatured() {
  const [challenges, setChallenges] = useState<ChallengeSummary[]>([]);
  const [leaders, setLeaders] = useState<LeaderboardRow[]>([]);

  useEffect(() => {
    api.get<ChallengeSummary[]>("/challenges").then(setChallenges).catch(() => {});
    api.get<LeaderboardRow[]>("/leaderboard").then(setLeaders).catch(() => {});
  }, []);

  const featured = challenges.filter((c) => c.is_featured && !c.is_coming_soon).slice(0, 3);
  const flagsCaptured = leaders.reduce((sum, r) => sum + r.solve_count, 0);

  const stats = [
    { label: "Challenges live", value: challenges.length },
    { label: "Players ranked", value: leaders.length },
    { label: "Flags captured", value: flagsCaptured },
  ];

  return (
    <section className="mx-auto max-w-6xl px-4 py-24">
      {/* Stats */}
      <Reveal className="grid grid-cols-1 gap-4 sm:grid-cols-3" stagger={0.1}>
        {stats.map((s) => (
          <div key={s.label} className="vh-card px-6 py-8 text-center">
            <div className="text-4xl font-semibold tracking-tight text-text">
              <CountUp end={s.value} />
            </div>
            <div className="mt-2 text-sm text-text-dim">{s.label}</div>
          </div>
        ))}
      </Reveal>

      {/* Featured challenges */}
      {featured.length > 0 && (
        <div className="mt-20">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-text">Featured challenges</h2>
              <p className="mt-2 text-text-dim">Hand-picked to get you started.</p>
            </div>
            <Link to="/challenges" className="hidden text-sm font-medium text-accent hover:text-accent-hover sm:inline">
              View all →
            </Link>
          </div>
          <Reveal className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" stagger={0.1}>
            {featured.map((c) => (
              <ChallengeCard key={c.id} challenge={c} />
            ))}
          </Reveal>
        </div>
      )}

      {/* Leaderboard teaser */}
      {leaders.length > 0 && (
        <div className="mt-20">
          <div className="flex items-end justify-between">
            <h2 className="text-2xl font-semibold tracking-tight text-text">Top of the board</h2>
            <Link to="/leaderboard" className="text-sm font-medium text-accent hover:text-accent-hover">
              Full leaderboard →
            </Link>
          </div>
          <Reveal className="mt-6 overflow-hidden rounded-lg border border-border">
            {leaders.slice(0, 3).map((r, i) => (
              <div
                key={r.user_id}
                className="flex items-center justify-between border-b border-border bg-surface px-5 py-4 last:border-b-0"
              >
                <div className="flex items-center gap-4">
                  <span className="w-6 text-lg">{i === 0 ? "🥇" : i === 1 ? "🥈" : "🥉"}</span>
                  <span className="font-medium text-text">{r.display_name ?? r.email}</span>
                </div>
                <div className="flex items-center gap-6 text-sm">
                  <span className="text-text-dim">{r.solve_count} solves</span>
                  <span className="font-semibold text-accent">{r.total_points} pts</span>
                </div>
              </div>
            ))}
          </Reveal>
        </div>
      )}
    </section>
  );
}

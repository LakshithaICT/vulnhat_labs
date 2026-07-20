import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { api } from "../lib/api";
import type { ChallengeSummary, Tag } from "../lib/types";
import { ChallengeCard, ComingSoonCard } from "../components/ChallengeCard";

type CategoryFilter = "all" | "red" | "blue";
type SolvedFilter = "all" | "solved" | "unsolved";

export default function ChallengesPage() {
  const [challenges, setChallenges] = useState<ChallengeSummary[] | null>(null);
  const [tags, setTags] = useState<Tag[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [category, setCategory] = useState<CategoryFilter>("all");
  const [difficulty, setDifficulty] = useState<string>("all");
  const [tag, setTag] = useState<string>("all");
  const [solved, setSolved] = useState<SolvedFilter>("all");

  useEffect(() => {
    api.get<Tag[]>("/tags").then(setTags).catch(() => {});
  }, []);

  useEffect(() => {
    const params = new URLSearchParams();
    if (category !== "all") params.set("category", category);
    if (difficulty !== "all") params.set("difficulty", difficulty);
    if (tag !== "all") params.set("tag", tag);
    if (solved !== "all") params.set("solved", solved === "solved" ? "true" : "false");

    const qs = params.toString();
    api
      .get<ChallengeSummary[]>(`/challenges${qs ? `?${qs}` : ""}`)
      .then(setChallenges)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load challenges"));
  }, [category, difficulty, tag, solved]);

  const selectClass = "vh-input text-sm";

  const showKingOfTheHill = category === "all" || category === "red";

  const grid = useMemo(() => challenges ?? [], [challenges]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-text">Challenges</h1>
          <p className="mt-1 text-sm text-text-dim">Pick a target. Red to attack, Blue to defend.</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <select className={selectClass} value={category} onChange={(e) => setCategory(e.target.value as CategoryFilter)}>
            <option value="all">All categories</option>
            <option value="red">Red Team</option>
            <option value="blue">Blue Team</option>
          </select>
          <select className={selectClass} value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
            <option value="all">All difficulties</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
            <option value="insane">Insane</option>
          </select>
          <select className={selectClass} value={tag} onChange={(e) => setTag(e.target.value)}>
            <option value="all">All tags</option>
            {tags.map((t) => (
              <option key={t.id} value={t.slug}>
                {t.name}
              </option>
            ))}
          </select>
          <select className={selectClass} value={solved} onChange={(e) => setSolved(e.target.value as SolvedFilter)}>
            <option value="all">Solved & unsolved</option>
            <option value="solved">Solved</option>
            <option value="unsolved">Unsolved</option>
          </select>
        </div>
      </div>

      {error && <p className="text-sm text-danger">{error}</p>}

      {challenges === null && !error && <p className="text-sm text-text-dim">Loading challenges…</p>}

      {challenges !== null && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {grid.map((c, i) => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: Math.min(i * 0.04, 0.4), ease: "easeOut" }}
            >
              <ChallengeCard challenge={c} />
            </motion.div>
          ))}
          {showKingOfTheHill && (
            <ComingSoonCard title="King of the Hill" category="red" />
          )}
          {grid.length === 0 && !showKingOfTheHill && (
            <p className="col-span-full text-sm text-text-dim">No challenges match these filters.</p>
          )}
        </div>
      )}
    </div>
  );
}

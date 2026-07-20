import { useEffect, useState } from "react";
import { api, ApiError } from "../../lib/api";
import type { ChallengeAdmin } from "../../lib/types";
import ChallengeForm from "../../components/admin/ChallengeForm";

export default function AdminChallengesPage() {
  const [challenges, setChallenges] = useState<ChallengeAdmin[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<ChallengeAdmin | "new" | null>(null);

  function load() {
    api
      .get<ChallengeAdmin[]>("/admin/challenges")
      .then(setChallenges)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Failed to load"));
  }

  useEffect(load, []);

  async function handleDelete(c: ChallengeAdmin) {
    if (!confirm(`Delete "${c.title}"? This cannot be undone.`)) return;
    await api.delete(`/admin/challenges/${c.id}`);
    load();
  }

  if (editing) {
    return (
      <ChallengeForm
        existing={editing === "new" ? undefined : editing}
        onDone={() => {
          setEditing(null);
          load();
        }}
        onCancel={() => setEditing(null)}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-between">
        <h2 className="text-sm font-medium uppercase tracking-wide text-text-muted">Challenges</h2>
        <button className="vh-btn-solid" onClick={() => setEditing("new")}>
          + New Challenge
        </button>
      </div>

      {error && <p className="text-sm text-danger">{error}</p>}
      {challenges === null && !error && <p className="text-sm text-text-dim">Loading…</p>}

      {challenges && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-text-muted">
              <tr className="border-b border-border">
                <th className="py-2 pr-4 font-medium">Slug</th>
                <th className="py-2 pr-4 font-medium">Title</th>
                <th className="py-2 pr-4 font-medium">Grading</th>
                <th className="py-2 pr-4 font-medium">Lab</th>
                <th className="py-2 pr-4 font-medium">Enabled</th>
                <th className="py-2 pr-4 font-medium">Featured</th>
                <th className="py-2 pr-4 font-medium">Coming Soon</th>
                <th className="py-2" />
              </tr>
            </thead>
            <tbody>
              {challenges.map((c) => (
                <tr key={c.id} className="border-b border-border/60">
                  <td className="py-2 pr-4 font-mono text-text-dim">{c.slug}</td>
                  <td className="py-2 pr-4 text-text">{c.title}</td>
                  <td className="py-2 pr-4 text-text-dim">{c.grading_method}</td>
                  <td className="py-2 pr-4 text-text-dim">{c.requires_lab ? "yes" : "-"}</td>
                  <td className="py-2 pr-4">{c.is_enabled ? "✅" : "—"}</td>
                  <td className="py-2 pr-4">{c.is_featured ? "✅" : "—"}</td>
                  <td className="py-2 pr-4">{c.is_coming_soon ? "✅" : "—"}</td>
                  <td className="py-2">
                    <button className="text-accent hover:underline" onClick={() => setEditing(c)}>
                      Edit
                    </button>{" "}
                    <button className="text-danger hover:underline" onClick={() => handleDelete(c)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

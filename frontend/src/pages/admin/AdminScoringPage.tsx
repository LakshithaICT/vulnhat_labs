import { useEffect, useState } from "react";
import { api, ApiError } from "../../lib/api";
import type { ScoringConfig } from "../../lib/types";

export default function AdminScoringPage() {
  const [config, setConfig] = useState<ScoringConfig | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get<ScoringConfig>("/admin/scoring-config").then(setConfig).catch(() => {});
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!config) return;
    setBusy(true);
    setError(null);
    setSaved(false);
    try {
      const updated = await api.patch<ScoringConfig>("/admin/scoring-config", config);
      setConfig(updated);
      setSaved(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Save failed");
    } finally {
      setBusy(false);
    }
  }

  if (!config) return <p className="text-text-dim text-sm">Loading…</p>;

  const label = "flex flex-col gap-1 text-xs font-medium text-text-dim";

  return (
    <form onSubmit={handleSubmit} className="vh-card flex max-w-md flex-col gap-4 p-4">
      <label className={label}>
        First-blood bonus (fraction, e.g. 0.10 = +10%)
        <input
          type="number"
          step="0.01"
          className="vh-input"
          value={config.first_blood_bonus_pct}
          onChange={(e) => setConfig({ ...config, first_blood_bonus_pct: Number(e.target.value) })}
        />
      </label>
      <label className={label}>
        Decay floor (fraction of base points, e.g. 0.20 = 20% minimum)
        <input
          type="number"
          step="0.01"
          className="vh-input"
          value={config.decay_min_points_pct}
          onChange={(e) => setConfig({ ...config, decay_min_points_pct: Number(e.target.value) })}
        />
      </label>
      <label className={label}>
        Decay curve
        <select
          className="vh-input"
          value={config.decay_curve}
          onChange={(e) => setConfig({ ...config, decay_curve: e.target.value })}
        >
          <option value="linear">linear</option>
          <option value="flat">flat (no decay)</option>
        </select>
      </label>

      {error && <p className="text-sm text-danger">{error}</p>}
      {saved && <p className="text-sm text-success">Saved.</p>}

      <button className="vh-btn-solid self-start" type="submit" disabled={busy}>
        {busy ? "Saving…" : "Save"}
      </button>
    </form>
  );
}

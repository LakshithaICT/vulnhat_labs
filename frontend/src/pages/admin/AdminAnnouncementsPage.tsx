import { useEffect, useState } from "react";
import { api, ApiError } from "../../lib/api";
import type { Announcement } from "../../lib/types";

const empty = { title: "", body_md: "", is_motd: false, is_active: true };

export default function AdminAnnouncementsPage() {
  const [items, setItems] = useState<Announcement[] | null>(null);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState<string | null>(null);

  function load() {
    api.get<Announcement[]>("/admin/announcements").then(setItems).catch(() => {});
  }
  useEffect(load, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await api.post("/admin/announcements", form);
      setForm(empty);
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to create");
    }
  }

  async function toggleActive(a: Announcement) {
    await api.patch(`/admin/announcements/${a.id}`, { ...a, is_active: !a.is_active });
    load();
  }

  async function toggleMotd(a: Announcement) {
    await api.patch(`/admin/announcements/${a.id}`, { ...a, is_motd: !a.is_motd });
    load();
  }

  async function handleDelete(a: Announcement) {
    if (!confirm(`Delete "${a.title}"?`)) return;
    await api.delete(`/admin/announcements/${a.id}`);
    load();
  }

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={handleCreate} className="vh-card flex max-w-md flex-col gap-3 p-4">
        <h3 className="text-sm font-medium text-text-dim">New announcement</h3>
        <input
          className="vh-input"
          placeholder="Title"
          required
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />
        <textarea
          className="vh-input min-h-[80px]"
          placeholder="Body (markdown)"
          required
          value={form.body_md}
          onChange={(e) => setForm({ ...form, body_md: e.target.value })}
        />
        <label className="flex items-center gap-2 text-xs text-text-dim">
          <input
            type="checkbox"
            checked={form.is_motd}
            onChange={(e) => setForm({ ...form, is_motd: e.target.checked })}
          />
          Set as MOTD (unsets any other active MOTD)
        </label>
        {error && <p className="text-sm text-danger">{error}</p>}
        <button className="vh-btn-solid self-start" type="submit">
          Create
        </button>
      </form>

      <div className="flex flex-col gap-2">
        {items?.map((a) => (
          <div key={a.id} className="vh-card flex items-center justify-between p-3">
            <div>
              <p className="text-sm font-medium text-text">
                {a.title} {a.is_motd && <span className="vh-badge bg-accent-tint text-accent">MOTD</span>}
                {!a.is_active && <span className="vh-badge bg-surface text-text-dim">inactive</span>}
              </p>
              <p className="mt-1 text-xs text-text-dim">{a.body_md}</p>
            </div>
            <div className="flex gap-3 text-xs">
              <button className="text-accent hover:underline" onClick={() => toggleMotd(a)}>
                {a.is_motd ? "unset motd" : "set motd"}
              </button>
              <button className="text-text-dim hover:underline" onClick={() => toggleActive(a)}>
                {a.is_active ? "deactivate" : "activate"}
              </button>
              <button className="text-danger hover:underline" onClick={() => handleDelete(a)}>
                delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

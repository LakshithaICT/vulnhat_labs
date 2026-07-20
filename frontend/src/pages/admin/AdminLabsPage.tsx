import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import type { AdminLabInstance } from "../../lib/types";

export default function AdminLabsPage() {
  const [labs, setLabs] = useState<AdminLabInstance[] | null>(null);

  function load() {
    api.get<AdminLabInstance[]>("/admin/labs").then(setLabs).catch(() => {});
  }
  useEffect(() => {
    load();
    const interval = setInterval(load, 10000);
    return () => clearInterval(interval);
  }, []);

  async function forceDestroy(l: AdminLabInstance) {
    if (!confirm(`Force-destroy lab for ${l.user_email}?`)) return;
    await api.post(`/admin/labs/${l.id}/destroy`);
    load();
  }

  const activeStatuses = ["queued", "provisioning", "running"];

  return (
    <table className="w-full text-left text-sm">
      <thead className="text-text-muted">
        <tr className="border-b border-border">
          <th className="py-2 pr-4 font-medium">User</th>
          <th className="py-2 pr-4 font-medium">Challenge</th>
          <th className="py-2 pr-4 font-medium">Status</th>
          <th className="py-2 pr-4 font-medium">Port</th>
          <th className="py-2 pr-4 font-medium">Expires</th>
          <th className="py-2" />
        </tr>
      </thead>
      <tbody>
        {labs?.map((l) => (
          <tr key={l.id} className="border-b border-border/60">
            <td className="py-2 pr-4 text-text-dim">{l.user_email}</td>
            <td className="py-2 pr-4 font-mono text-text">{l.challenge_slug}</td>
            <td className="py-2 pr-4">{l.status}</td>
            <td className="py-2 pr-4 text-text-dim">{l.ttyd_host_port ?? "-"}</td>
            <td className="py-2 pr-4 text-text-dim">{l.expires_at ? new Date(l.expires_at).toLocaleTimeString() : "-"}</td>
            <td className="py-2">
              {activeStatuses.includes(l.status) && (
                <button className="text-danger hover:underline" onClick={() => forceDestroy(l)}>
                  force-destroy
                </button>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

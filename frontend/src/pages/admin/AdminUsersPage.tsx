import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import type { AdminUser } from "../../lib/types";
import { useAuth } from "../../lib/auth";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[] | null>(null);
  const { user: me } = useAuth();

  function load() {
    api.get<AdminUser[]>("/admin/users").then(setUsers).catch(() => {});
  }
  useEffect(load, []);

  async function toggleBan(u: AdminUser) {
    await api.patch(`/admin/users/${u.id}`, { is_banned: !u.is_banned });
    load();
  }

  async function toggleRole(u: AdminUser) {
    await api.patch(`/admin/users/${u.id}`, { role: u.role === "admin" ? "user" : "admin" });
    load();
  }

  return (
    <table className="w-full text-left text-sm">
      <thead className="text-text-muted">
        <tr className="border-b border-border">
          <th className="py-2 pr-4 font-medium">Email</th>
          <th className="py-2 pr-4 font-medium">Name</th>
          <th className="py-2 pr-4 font-medium">Role</th>
          <th className="py-2 pr-4 font-medium">Banned</th>
          <th className="py-2" />
        </tr>
      </thead>
      <tbody>
        {users?.map((u) => (
          <tr key={u.id} className="border-b border-border/60">
            <td className="py-2 pr-4 text-text-dim">{u.email}</td>
            <td className="py-2 pr-4 text-text">{u.display_name ?? "-"}</td>
            <td className="py-2 pr-4">{u.role}</td>
            <td className="py-2 pr-4">{u.is_banned ? "✅" : "—"}</td>
            <td className="py-2">
              <button className="text-accent hover:underline" onClick={() => toggleRole(u)} disabled={u.id === me?.id}>
                {u.role === "admin" ? "demote" : "promote"}
              </button>{" "}
              <button className="text-danger hover:underline" onClick={() => toggleBan(u)} disabled={u.id === me?.id}>
                {u.is_banned ? "unban" : "ban"}
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

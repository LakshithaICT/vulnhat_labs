import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../lib/auth";

export function RequireAuth() {
  const { user, loading } = useAuth();
  if (loading) return <div className="p-8 text-center text-text-dim">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  return <Outlet />;
}

export function RequireAdmin() {
  const { user, loading } = useAuth();
  if (loading) return <div className="p-8 text-center text-text-dim">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== "admin") return <Navigate to="/challenges" replace />;
  return <Outlet />;
}

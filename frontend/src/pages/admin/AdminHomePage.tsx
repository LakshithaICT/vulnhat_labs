import { NavLink, Outlet, useLocation } from "react-router-dom";

const tabs = [
  { to: "/admin/challenges", label: "Challenges" },
  { to: "/admin/labs", label: "Labs" },
  { to: "/admin/users", label: "Users" },
  { to: "/admin/scoring", label: "Scoring" },
  { to: "/admin/announcements", label: "Announcements" },
];

export default function AdminHomePage() {
  const location = useLocation();
  const isRoot = location.pathname === "/admin";

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-xl font-semibold text-text">Admin</h1>
      <nav className="mt-4 flex gap-1 border-b border-border">
        {tabs.map((t) => (
          <NavLink
            key={t.to}
            to={t.to}
            className={({ isActive }) =>
              `px-3 py-2 text-sm font-medium border-b-2 -mb-px ${
                isActive ? "border-accent text-accent" : "border-transparent text-text-dim hover:text-text"
              }`
            }
          >
            {t.label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-6">{isRoot ? <p className="text-text-dim text-sm">Select a section.</p> : <Outlet />}</div>
    </div>
  );
}

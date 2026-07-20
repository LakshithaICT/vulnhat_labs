import { NavLink } from "react-router-dom";
import { useAuth } from "../lib/auth";

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `px-3 py-2 text-sm font-medium rounded-md transition-colors ${
    isActive ? "text-accent bg-accent-tint" : "text-text-dim hover:text-text hover:bg-surface"
  }`;

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-6">
          <NavLink to="/" className="text-lg font-semibold text-text">
            VULNHAT<span className="text-accent"> LABS</span>
          </NavLink>
          <nav className="hidden gap-1 sm:flex">
            <NavLink to="/challenges" className={linkClass}>
              Challenges
            </NavLink>
            <NavLink to="/leaderboard" className={linkClass}>
              Leaderboard
            </NavLink>
            {user?.role === "admin" && (
              <NavLink to="/admin" className={linkClass}>
                Admin
              </NavLink>
            )}
          </nav>
        </div>
        <div className="flex items-center gap-3">
          {user ? (
            <>
              <NavLink to={`/profile/${user.id}`} className="text-sm text-text-dim hover:text-text">
                {user.display_name ?? user.email}
              </NavLink>
              <button className="vh-btn" onClick={() => logout()}>
                Sign out
              </button>
            </>
          ) : (
            <NavLink to="/login" className="vh-btn-solid">
              Sign in
            </NavLink>
          )}
        </div>
      </div>
    </header>
  );
}

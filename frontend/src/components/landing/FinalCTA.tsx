import { Link } from "react-router-dom";
import { useAuth } from "../../lib/auth";
import { Reveal } from "../motion/Reveal";

export default function FinalCTA() {
  const { user } = useAuth();
  return (
    <section className="mx-auto max-w-6xl px-4 pb-24">
      <Reveal>
        <div className="relative overflow-hidden rounded-2xl border border-border bg-surface px-6 py-16 text-center">
          <div className="pointer-events-none absolute inset-0 bg-grid-faint [background-size:38px_38px] [mask-image:radial-gradient(ellipse_at_center,black_10%,transparent_70%)]" />
          <div className="pointer-events-none absolute left-1/2 top-full h-72 w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent-glow opacity-25 blur-[120px]" />
          <div className="relative">
            <h2 className="mx-auto max-w-xl text-3xl font-semibold tracking-tight text-text sm:text-4xl">
              Ready to capture your first flag?
            </h2>
            <p className="mx-auto mt-4 max-w-md text-text-dim">
              Sign in with Google and launch a lab in seconds. No downloads, no setup.
            </p>
            <div className="mt-8 flex justify-center gap-3">
              <Link to={user ? "/challenges" : "/login"} className="vh-btn-solid px-6 py-3 text-base shadow-glow">
                {user ? "Go to challenges" : "Get started"}
              </Link>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export function LandingFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row">
        <span className="text-lg font-semibold text-text">
          VULNHAT<span className="text-accent"> LABS</span>
        </span>
        <nav className="flex gap-6 text-sm text-text-dim">
          <Link to="/challenges" className="hover:text-text">
            Challenges
          </Link>
          <Link to="/leaderboard" className="hover:text-text">
            Leaderboard
          </Link>
          <Link to="/login" className="hover:text-text">
            Sign in
          </Link>
        </nav>
        <span className="font-mono text-xs text-text-muted">VULNHAT&#123;&#125; · training platform</span>
      </div>
    </footer>
  );
}

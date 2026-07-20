import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../lib/auth";

export default function LoginPage() {
  const { authMode, devLogin, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleDevLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await devLogin(email, displayName || email.split("@")[0]);
      navigate("/challenges");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setBusy(false);
    }
  }

  async function handleGoogleLogin() {
    setError(null);
    setBusy(true);
    try {
      await loginWithGoogle();
      navigate("/challenges");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-sm flex-col gap-6 px-4 py-24">
      <div className="text-center">
        <h1 className="text-2xl font-semibold text-text">
          VULNHAT<span className="text-accent"> LABS</span>
        </h1>
        <p className="mt-1 text-sm text-text-dim">Sign in to start hacking.</p>
      </div>

      {authMode === "firebase" ? (
        <button className="vh-btn-solid w-full" onClick={handleGoogleLogin} disabled={busy}>
          Sign in with Google
        </button>
      ) : (
        <form onSubmit={handleDevLogin} className="vh-card-elevated flex flex-col gap-3 p-5">
          <div className="vh-badge bg-warn-bg text-warn self-start">Dev auth mode</div>
          <p className="text-xs text-text-dim">
            No Firebase project is configured yet. This dev login upserts a local user by email —
            swap <code className="font-mono">AUTH_MODE=firebase</code> once Firebase credentials are set.
          </p>
          <label className="flex flex-col gap-1 text-sm">
            Email
            <input
              className="vh-input"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Display name
            <input
              className="vh-input"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="optional"
            />
          </label>
          {error && <p className="text-sm text-danger">{error}</p>}
          <button className="vh-btn-solid mt-2" type="submit" disabled={busy}>
            {busy ? "Signing in…" : "Continue"}
          </button>
        </form>
      )}
    </div>
  );
}

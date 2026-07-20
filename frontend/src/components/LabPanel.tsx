import { useEffect, useRef, useState } from "react";
import { api, ApiError } from "../lib/api";
import type { ChallengeDetail } from "../lib/types";
import FlagSubmitForm from "./FlagSubmitForm";

interface LabInstance {
  id: string;
  challenge_id: string;
  status: string;
  ttyd_url_path: string | null;
  requested_at: string;
  started_at: string | null;
  expires_at: string | null;
  error_message: string | null;
}

interface Props {
  challenge: ChallengeDetail;
  onSolved: () => void;
}

function formatRemaining(expiresAt: string | null): string {
  if (!expiresAt) return "";
  const ms = new Date(expiresAt).getTime() - Date.now();
  if (ms <= 0) return "expired";
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export default function LabPanel({ challenge, onSolved }: Props) {
  const [instance, setInstance] = useState<LabInstance | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [, forceTick] = useState(0);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  function stopPolling() {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }

  function poll(instanceId: string) {
    stopPolling();
    pollRef.current = setInterval(async () => {
      try {
        const current = await api.get<LabInstance>(`/labs/${instanceId}/status`);
        setInstance(current);
        if (!["queued", "provisioning"].includes(current.status)) {
          stopPolling();
        }
      } catch {
        stopPolling();
      }
    }, 4000);
  }

  useEffect(() => {
    const countdown = setInterval(() => forceTick((t) => t + 1), 1000);
    return () => {
      clearInterval(countdown);
      stopPolling();
    };
  }, []);

  async function handleStart() {
    setBusy(true);
    setError(null);
    try {
      const started = await api.post<LabInstance>(`/labs/${challenge.slug}/start`);
      setInstance(started);
      if (["queued", "provisioning"].includes(started.status)) {
        poll(started.id);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to start lab");
    } finally {
      setBusy(false);
    }
  }

  async function handleDestroy() {
    if (!instance) return;
    setBusy(true);
    try {
      await api.delete(`/labs/${instance.id}`);
      stopPolling();
      setInstance(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to destroy lab");
    } finally {
      setBusy(false);
    }
  }

  if (!instance) {
    return (
      <div className="flex flex-col gap-3">
        <p className="text-sm text-text-dim">
          This challenge provisions a disposable lab: an attack-box terminal on a private network with the
          vulnerable target. TTL: {challenge.lab_ttl_minutes} minutes.
        </p>
        {error && <p className="text-sm text-danger">{error}</p>}
        <button className="vh-btn-solid self-start" onClick={handleStart} disabled={busy}>
          {busy ? "Starting…" : "Start Lab"}
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="vh-badge bg-surface text-text-dim">status: {instance.status}</span>
        {instance.expires_at && instance.status === "running" && (
          <span className="font-mono text-xs text-text-muted">expires in {formatRemaining(instance.expires_at)}</span>
        )}
        <button className="vh-btn" onClick={handleDestroy} disabled={busy}>
          Destroy Lab
        </button>
      </div>

      {["queued", "provisioning"].includes(instance.status) && (
        <p className="text-sm text-text-dim">Provisioning your lab… this takes ~15-20s.</p>
      )}

      {instance.status === "error" && (
        <p className="text-sm text-danger">Lab failed: {instance.error_message ?? "unknown error"}</p>
      )}

      {instance.status === "running" && instance.ttyd_url_path && (
        <div className="vh-terminal">
          <iframe
            title="lab terminal"
            src={instance.ttyd_url_path}
            className="h-[420px] w-full border-0 bg-terminal"
          />
        </div>
      )}

      {error && <p className="text-sm text-danger">{error}</p>}

      {instance.status === "running" && (
        <div className="mt-2">
          <p className="mb-2 text-xs text-text-muted">Captured the flag? Submit it below.</p>
          <FlagSubmitForm challenge={challenge} onSolved={onSolved} />
        </div>
      )}
    </div>
  );
}

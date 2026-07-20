import { useEffect, useState } from "react";
import { api } from "../lib/api";
import type { Announcement } from "../lib/types";

export default function MotdBanner() {
  const [motd, setMotd] = useState<Announcement | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    api
      .get<Announcement | null>("/announcements/motd")
      .then(setMotd)
      .catch(() => {});
  }, []);

  if (!motd || dismissed) return null;

  return (
    <div className="border-b border-border bg-accent-tint px-4 py-2">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
        <p className="text-xs text-text">
          <span className="font-semibold text-accent">{motd.title}:</span> {motd.body_md}
        </p>
        <button className="text-xs text-text-muted hover:text-text-dim" onClick={() => setDismissed(true)}>
          dismiss
        </button>
      </div>
    </div>
  );
}

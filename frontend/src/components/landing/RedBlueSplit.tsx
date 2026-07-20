import { useLayoutEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "../../lib/gsap";

const red = {
  title: "Red Team",
  tag: "Offensive",
  blurb: "Break into vulnerable, disposable targets and prove it with a captured flag.",
  points: [
    "Web & network exploitation",
    "Container privilege escalation",
    "Active Directory via Samba",
    "Live in-browser attack box",
  ],
};

const blue = {
  title: "Blue Team",
  tag: "Defensive",
  blurb: "Hunt misconfigurations, analyze signals, and harden systems under time pressure.",
  points: [
    "Detection & log analysis",
    "Incident response scenarios",
    "IaC misconfiguration hunts",
    "Automated grading via checkov",
  ],
};

export default function RedBlueSplit() {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from(".rb-card-red", {
        opacity: 0,
        x: -40,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 78%", once: true },
      });
      gsap.from(".rb-card-blue", {
        opacity: 0,
        x: 40,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 78%", once: true },
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section className="mx-auto max-w-6xl px-4 py-24">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-3xl font-semibold tracking-tight text-text sm:text-4xl">Two disciplines. One platform.</h2>
        <p className="mt-4 text-text-dim">
          Train the full spectrum — attack like an adversary, then defend like the team that has to stop them.
        </p>
      </div>

      <div ref={ref} className="mt-14 grid gap-6 md:grid-cols-2">
        <TeamCard variant="red" data={red} />
        <TeamCard variant="blue" data={blue} />
      </div>
    </section>
  );
}

function TeamCard({
  variant,
  data,
}: {
  variant: "red" | "blue";
  data: typeof red;
}) {
  const isRed = variant === "red";
  const accent = isRed ? "text-red" : "text-blue";
  const glowBg = isRed ? "bg-red-bg" : "bg-blue-bg";
  const ring = isRed ? "hover:border-red/40" : "hover:border-blue/40";

  return (
    <div
      className={`rb-card-${variant} group relative overflow-hidden rounded-xl border border-border bg-surface p-8 transition-colors ${ring}`}
    >
      <div className={`pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full ${glowBg} blur-3xl`} />
      <div className="relative">
        <div className="flex items-center gap-3">
          <span className={`vh-badge ${isRed ? "bg-red-bg text-red" : "bg-blue-bg text-blue"}`}>{data.tag}</span>
        </div>
        <h3 className={`mt-4 text-2xl font-semibold ${accent}`}>{data.title}</h3>
        <p className="mt-2 max-w-md text-text-dim">{data.blurb}</p>

        <ul className="mt-6 space-y-3">
          {data.points.map((p) => (
            <li key={p} className="flex items-center gap-3 text-sm text-text">
              <span
                className={`flex h-5 w-5 flex-none items-center justify-center rounded-full ${
                  isRed ? "bg-red-bg text-red" : "bg-blue-bg text-blue"
                }`}
              >
                <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M2.5 6.5l2.5 2.5 4.5-5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              {p}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

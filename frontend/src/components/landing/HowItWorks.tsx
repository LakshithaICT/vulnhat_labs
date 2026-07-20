import { useLayoutEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "../../lib/gsap";

const steps = [
  {
    title: "Pick a challenge",
    body: "Browse Red and Blue challenges filtered by category, difficulty, and tag.",
  },
  {
    title: "Spin up a lab",
    body: "One click provisions an isolated, disposable Docker environment scoped just to you.",
  },
  {
    title: "Hack in the browser",
    body: "You get a full terminal on an attack box on a private network — no VPN, no local setup.",
  },
  {
    title: "Capture the flag",
    body: "Exploit the target, retrieve your unique VULNHAT{} flag, and submit it for grading.",
  },
  {
    title: "Climb the board",
    body: "Earn dynamic points with decay and first-blood bonuses, then rank up the leaderboard.",
  },
];

export default function HowItWorks() {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from(".hiw-step", {
        opacity: 0,
        y: 24,
        duration: 0.6,
        ease: "power3.out",
        stagger: 0.12,
        scrollTrigger: { trigger: el, start: "top 80%", once: true },
      });
      gsap.from(".hiw-line", {
        scaleY: 0,
        transformOrigin: "top",
        duration: 1.2,
        ease: "power2.out",
        scrollTrigger: { trigger: el, start: "top 80%", once: true },
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section className="border-y border-border bg-bg-soft">
      <div className="mx-auto max-w-4xl px-4 py-24">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-text sm:text-4xl">How it works</h2>
          <p className="mt-4 text-text-dim">From zero to captured flag in about a minute.</p>
        </div>

        <div ref={ref} className="relative mt-14 pl-4">
          {/* vertical connecting line */}
          <div className="hiw-line absolute left-[26px] top-2 bottom-2 w-px bg-gradient-to-b from-accent/60 via-border to-transparent" />

          <ol className="space-y-8">
            {steps.map((s, i) => (
              <li key={s.title} className="hiw-step relative flex gap-5">
                <span className="relative z-10 flex h-11 w-11 flex-none items-center justify-center rounded-full border border-border bg-surface font-mono text-sm font-semibold text-accent">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="pt-1.5">
                  <h3 className="text-lg font-semibold text-text">{s.title}</h3>
                  <p className="mt-1 text-text-dim">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

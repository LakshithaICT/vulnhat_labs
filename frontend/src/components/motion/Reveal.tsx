import { useLayoutEffect, useRef, type PropsWithChildren } from "react";
import { gsap, ScrollTrigger } from "../../lib/gsap";

interface RevealProps {
  /** Vertical offset the element animates up from. */
  y?: number;
  /** Delay in seconds. */
  delay?: number;
  className?: string;
  /** If set, stagger direct children instead of animating the wrapper as one. */
  stagger?: number;
  as?: "div" | "section" | "ul" | "li";
}

/**
 * GSAP ScrollTrigger reveal. Fades/slides content up the first time it scrolls
 * into view. Respects prefers-reduced-motion (renders content immediately).
 */
export function Reveal({
  children,
  y = 24,
  delay = 0,
  className,
  stagger,
  as = "div",
}: PropsWithChildren<RevealProps>) {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const targets = stagger ? el.children : el;
      gsap.from(targets, {
        opacity: 0,
        y,
        duration: 0.7,
        delay,
        ease: "power3.out",
        stagger: stagger ?? 0,
        scrollTrigger: { trigger: el, start: "top 85%", once: true },
      });
    }, el);

    return () => ctx.revert();
  }, [y, delay, stagger]);

  const Tag = as as "div";
  return (
    <Tag ref={ref as never} className={className}>
      {children}
    </Tag>
  );
}

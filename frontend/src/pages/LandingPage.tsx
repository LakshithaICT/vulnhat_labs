import { useEffect } from "react";
import { ScrollTrigger } from "../lib/gsap";
import Hero from "../components/landing/Hero";
import RedBlueSplit from "../components/landing/RedBlueSplit";
import HowItWorks from "../components/landing/HowItWorks";
import StatsFeatured from "../components/landing/StatsFeatured";
import FinalCTA, { LandingFooter } from "../components/landing/FinalCTA";

export default function LandingPage() {
  // Async content (featured challenges, leaderboard) changes page height after
  // ScrollTriggers are created — refresh once mounted so start/end positions
  // stay accurate.
  useEffect(() => {
    const id = setTimeout(() => ScrollTrigger.refresh(), 400);
    return () => clearTimeout(id);
  }, []);

  return (
    <div className="bg-bg">
      <Hero />
      <RedBlueSplit />
      <HowItWorks />
      <StatsFeatured />
      <FinalCTA />
      <LandingFooter />
    </div>
  );
}

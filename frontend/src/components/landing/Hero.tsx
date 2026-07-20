import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useAuth } from "../../lib/auth";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.05 } },
};
const item = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

export default function Hero() {
  const { user } = useAuth();
  const primaryTo = user ? "/challenges" : "/login";

  return (
    <section className="relative overflow-hidden">
      {/* Background: faint grid + radial indigo glow */}
      <div className="pointer-events-none absolute inset-0 bg-grid-faint [background-size:44px_44px] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]" />
      <div className="pointer-events-none absolute left-1/2 top-[-10%] h-[520px] w-[880px] -translate-x-1/2 rounded-full bg-accent-glow opacity-20 blur-[120px]" />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pb-24 pt-20 lg:grid-cols-2 lg:pt-28">
        <motion.div variants={container} initial="hidden" animate="show">
          <motion.div variants={item}>
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-text-dim">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              Red Team · Blue Team · CTF labs
            </span>
          </motion.div>

          <motion.h1
            variants={item}
            className="mt-6 text-4xl font-semibold leading-[1.08] tracking-tight text-text sm:text-5xl lg:text-6xl"
          >
            Where security skills
            <br />
            are <span className="text-accent">forged.</span>
          </motion.h1>

          <motion.p variants={item} className="mt-5 max-w-lg text-lg leading-relaxed text-text-dim">
            Hands-on offensive and defensive challenges backed by isolated, disposable Docker labs.
            Exploit real targets in your browser, capture unique{" "}
            <span className="font-mono text-text">VULNHAT&#123;&#125;</span> flags, and climb the board.
          </motion.p>

          <motion.div variants={item} className="mt-8 flex flex-wrap items-center gap-3">
            <Link to={primaryTo} className="vh-btn-solid px-5 py-2.5 text-base shadow-glow">
              Start hacking
            </Link>
            <Link to="/challenges" className="vh-btn px-5 py-2.5 text-base">
              Explore challenges
            </Link>
          </motion.div>

          <motion.div variants={item} className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-text-muted">
            <span>No VPN required</span>
            <span className="text-border">•</span>
            <span>In-browser terminal</span>
            <span className="text-border">•</span>
            <span>Anti-cheat dynamic flags</span>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24, rotateX: 8 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ duration: 0.9, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="[perspective:1200px]"
        >
          <TerminalMock />
        </motion.div>
      </div>
    </section>
  );
}

function TerminalMock() {
  return (
    <div className="vh-terminal shadow-elevated">
      <div className="flex items-center gap-2 border-b border-border/60 bg-white/[0.02] px-4 py-2.5">
        <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
        <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
        <span className="h-3 w-3 rounded-full bg-[#28c840]" />
        <span className="ml-3 font-mono text-xs text-text-muted">hacker@attack-box: ~</span>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed">
        <code>
          <span className="text-accent-hover">$</span> curl -s http://target:5000/diagnostics \{"\n"}
          {"    "}--data-urlencode <span className="text-success">'host=127.0.0.1; cat /flag/flag.txt'</span>
          {"\n\n"}
          <span className="text-text-muted">PING 127.0.0.1 (127.0.0.1): 56 data bytes</span>
          {"\n"}
          <span className="text-text-muted">64 bytes from 127.0.0.1: icmp_seq=0 ttl=64</span>
          {"\n\n"}
          <span className="text-warn">VULNHAT&#123;2a3e3d7050344ccee34434a46f1a772b&#125;</span>
          {"\n"}
          <span className="text-accent-hover">$</span> <span className="inline-block h-4 w-2 translate-y-0.5 animate-pulse bg-terminal-text" />
        </code>
      </pre>
    </div>
  );
}

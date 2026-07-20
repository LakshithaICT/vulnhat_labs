import type { Config } from "tailwindcss";
import typography from "@tailwindcss/typography";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Base surfaces — near-black, faintly cool.
        bg: "#0a0b0f",
        "bg-soft": "#0d0f14",
        surface: "#121419",
        "surface-raised": "#181b22",
        border: "#23262e",
        "border-subtle": "#1a1d23",

        // Signature indigo — tuned brighter for legibility on dark.
        accent: "#6366f1",
        "accent-hover": "#818cf8",
        "accent-strong": "#4f46e5",
        "accent-tint": "rgba(99,102,241,0.12)",
        "accent-glow": "rgba(99,102,241,0.35)",

        text: "#e6e8ec",
        "text-dim": "#9ba1ae",
        "text-muted": "#646a77",

        danger: "#f97066",
        "danger-bg": "rgba(240,68,56,0.12)",
        success: "#47cd89",
        "success-bg": "rgba(18,183,106,0.12)",
        warn: "#fdb022",
        "warn-bg": "rgba(253,176,34,0.12)",
        info: "#53b1fd",
        "info-bg": "rgba(53,177,253,0.12)",

        // Red/Blue team identity — independent of the indigo brand accent.
        red: "#f97066",
        "red-bg": "rgba(240,68,56,0.10)",
        blue: "#53b1fd",
        "blue-bg": "rgba(53,177,253,0.10)",

        // Terminal / code / flag blocks — deepest surface for contrast.
        terminal: "#08090c",
        "terminal-text": "#e6e8ec",
      },
      fontFamily: {
        sans: ['"Inter Variable"', "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono Variable"', '"JetBrains Mono"', "ui-monospace", "monospace"],
      },
      boxShadow: {
        elevated: "0 8px 30px -6px rgb(0 0 0 / 0.5), 0 2px 8px -2px rgb(0 0 0 / 0.4)",
        glow: "0 0 40px -8px rgba(99,102,241,0.45)",
      },
      backgroundImage: {
        "grid-faint":
          "linear-gradient(to right, rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.035) 1px, transparent 1px)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.5s ease-out both",
      },
    },
  },
  plugins: [typography],
} satisfies Config;

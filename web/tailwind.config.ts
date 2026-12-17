import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  darkMode: ["class", '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        // Graphite / ink surfaces — tokenized for theme toggle.
        ink: {
          DEFAULT: "var(--ink)",
          raised: "var(--ink-raised)",
          sunken: "var(--ink-sunken)",
          hover: "var(--ink-hover)",
        },
        line: {
          DEFAULT: "var(--line)",
          strong: "var(--line-strong)",
        },
        ash: {
          DEFAULT: "var(--ash)",
          dim: "var(--ash-dim)",
          faint: "var(--ash-faint)",
        },
        amber: {
          DEFAULT: "var(--amber)",
          bright: "var(--amber-bright)",
          dim: "var(--amber-dim)",
          wash: "var(--amber-wash)",
        },
        verdict: {
          flag: "var(--verdict-flag)",
          flagWash: "var(--verdict-flag-wash)",
          review: "var(--verdict-review)",
          reviewWash: "var(--verdict-review-wash)",
          approve: "var(--verdict-approve)",
          approveWash: "var(--verdict-approve-wash)",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "ui-monospace", "monospace"],
      },
      fontSize: {
        "2xs": ["0.6875rem", { lineHeight: "1rem" }],
      },
      borderRadius: {
        DEFAULT: "2px",
        sm: "2px",
        md: "3px",
      },
      letterSpacing: {
        label: "0.08em",
      },
    },
  },
  plugins: [],
};

export default config;

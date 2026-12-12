import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "var(--canvas)",
        surface: "var(--surface)",
        raised: "var(--raised)",
        "row-hover": "var(--row-hover)",
        inset: "var(--inset)",
        line: "var(--border)",
        "line-input": "var(--border-input)",
        "line-emphasis": "var(--border-emphasis)",
        "tx-strong": "var(--text-strong)",
        "tx-primary": "var(--text-primary)",
        "tx-body": "var(--text-body)",
        "tx-reading": "var(--text-reading)",
        "tx-meta": "var(--text-meta)",
        accent: "var(--accent)",
        "on-accent": "var(--on-accent)",
      },
      fontFamily: {
        sans: ["var(--font-geist)", "system-ui", "-apple-system", '"Segoe UI"', "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "monospace"],
      },
      fontSize: {
        body: ["15px", { lineHeight: "1.55" }],
        reading: ["16.5px", { lineHeight: "1.7" }],
        "post-title": ["17px", { lineHeight: "1.35", fontWeight: "600" }],
        "page-title": ["27px", { lineHeight: "1.25", letterSpacing: "-0.02em", fontWeight: "600" }],
        meta: ["13px", { lineHeight: "1.45" }],
        mono: ["12px", { lineHeight: "1.45" }],
      },
      borderRadius: {
        card: "12px",
        btn: "8px",
        badge: "5px",
        none: "0px",
      },
      maxWidth: {
        shell: "1180px",
        wide: "1080px",
      },
      transitionDuration: {
        state: "125ms",
      },
    },
  },
  plugins: [],
};
export default config;

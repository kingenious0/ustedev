import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        accent: "#e8b44a",
        "on-accent": "#0c0c0d",
        canvas: "#0c0c0d",
        "border-hairline": "#1f1f21",
        "border-subtle": "#18181a",
        "text-primary": "#e8e8e8",
        "text-secondary": "#c8c8c9",
        "text-body": "#8a8a8d",
        "text-meta-mid": "#7a7a7d",
        "text-meta": "#5a5a5d",
        "text-action": "#4a4a4d",
        "text-faint": "#3a3a3d",
        danger: "#c86a5a",
        "danger-hover": "#a85545",
        "surface-container": "#141416",
        "avatar-bg": "#2a2a2c",
      },
      borderRadius: { none: "0px", DEFAULT: "0px" },
      spacing: { xs: "4px", sm: "8px", md: "12px", lg: "16px", xl: "24px", "2xl": "32px" },
      fontFamily: {
        headline: ['"system-ui"', "sans-serif"],
        body: ['"system-ui"', "sans-serif"],
        label: ['"monospace"', "sans-serif"],
      },
      fontSize: {
        "headline-lg": ["18px", { lineHeight: "24px", letterSpacing: "-0.2px", fontWeight: "500" }],
        "body-md": ["13px", { lineHeight: "22px", fontWeight: "400" }],
        "label-md": ["11px", { lineHeight: "16px", fontWeight: "400" }],
        "label-sm": ["10px", { lineHeight: "14px", fontWeight: "500" }],
      },
      transitionDuration: { "state-change": "100ms" },
      transitionTimingFunction: { "state-change": "ease-out" },
    },
  },
  plugins: [],
};
export default config;

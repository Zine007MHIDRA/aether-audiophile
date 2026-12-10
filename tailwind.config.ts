import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        aether: {
          black: "var(--color-black)",
          dark: "var(--color-dark)",
          surface: "var(--color-surface)",
          elevated: "var(--color-elevated)",
          highlight: "var(--color-highlight)",
          border: "var(--color-border)",
          "border-subtle": "var(--color-border-subtle)",
          copper: "var(--color-accent)",
          "copper-bright": "var(--color-accent-bright)",
          "copper-deep": "var(--color-accent-deep)",
          "copper-glow": "var(--color-accent-glow)",
          /* Semantic aliases kept for backwards-compatible utility usage */
          gold: "var(--color-accent)",
          "gold-hover": "var(--color-accent-bright)",
          "gold-muted": "var(--color-accent-deep)",
          "gold-glow": "var(--color-accent-glow)",
          text: "var(--color-text)",
          subdued: "var(--color-subdued)",
          muted: "var(--color-muted)",
        },
      },
      fontFamily: {
        serif: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "-apple-system", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      boxShadow: {
        "copper-glow": "0 0 28px -4px rgba(217, 119, 66, 0.28)",
        "gold-glow": "0 0 28px -4px rgba(217, 119, 66, 0.28)",
        "island": "0 20px 50px -10px rgba(0, 0, 0, 0.85), 0 0 0 1px rgba(245, 240, 232, 0.09)",
      },
    },
  },
  plugins: [],
};
export default config;

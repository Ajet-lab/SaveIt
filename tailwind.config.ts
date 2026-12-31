import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // RGB channel variables ensure Tailwind v3 /opacity modifiers always compile cleanly
        paper: "rgb(var(--paper-rgb) / <alpha-value>)",
        tile: "rgb(var(--tile-rgb) / <alpha-value>)",
        chip: "rgb(var(--chip-rgb) / <alpha-value>)",
        mist: "rgb(var(--mist-rgb) / <alpha-value>)",
        cream: "rgb(var(--cream-rgb) / <alpha-value>)",
        ink: {
          DEFAULT: "rgb(var(--ink-rgb) / <alpha-value>)",
          strong: "rgb(var(--ink-strong-rgb) / <alpha-value>)",
          sub: "rgb(var(--ink-sub-rgb) / <alpha-value>)",
          soft: "rgb(var(--ink-soft-rgb) / <alpha-value>)",
          mute: "rgb(var(--ink-mute-rgb) / <alpha-value>)",
        },
        line: {
          DEFAULT: "var(--line)",
          soft: "var(--line-soft)",
        },
        brand: {
          950: "rgb(var(--brand-950-rgb) / <alpha-value>)",
          900: "rgb(var(--brand-900-rgb) / <alpha-value>)",
          800: "rgb(var(--brand-800-rgb) / <alpha-value>)",
          700: "rgb(var(--brand-700-rgb) / <alpha-value>)",
          600: "rgb(var(--brand-600-rgb) / <alpha-value>)",
          500: "rgb(var(--brand-500-rgb) / <alpha-value>)",
          400: "var(--brand-400)",
          100: "rgb(var(--brand-100-rgb) / <alpha-value>)",
          75: "var(--brand-75)",
          50: "var(--brand-50)",
        },
        gold: {
          400: "rgb(var(--gold-400-rgb) / <alpha-value>)",
          500: "rgb(var(--gold-500-rgb) / <alpha-value>)",
          600: "rgb(var(--gold-600-rgb) / <alpha-value>)",
          700: "rgb(var(--gold-700-rgb) / <alpha-value>)",
          100: "rgb(var(--gold-100-rgb) / <alpha-value>)",
          50: "rgb(var(--gold-50-rgb) / <alpha-value>)",
        },
        danger: {
          DEFAULT: "rgb(var(--danger-rgb) / <alpha-value>)",
          soft: "var(--danger-soft)",
        },
        warning: {
          DEFAULT: "rgb(var(--warning-rgb) / <alpha-value>)",
          soft: "var(--warning-soft)",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "-apple-system", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      borderRadius: {
        card: "26px",
        editorial: "28px",
        tile: "20px",
        inner: "18px",
        frame: "14px",
      },
      boxShadow: {
        card: "0 0 0 1px var(--line), 0 18px 42px -28px rgba(15, 23, 42, 0.16)",
        "card-focus": "0 0 0 2px var(--brand-600), 0 24px 48px -28px rgba(37, 99, 235, 0.25)",
        ui: "0 0 0 1px rgba(15, 23, 42, 0.08), 0 28px 56px -22px rgba(29, 78, 216, 0.28)",
        pill: "0 0 0 1px var(--line), 0 8px 20px -14px rgba(15, 23, 42, 0.2)",
        btn: "inset 0 1px 0 rgba(255, 255, 255, 0.28), 0 12px 24px -10px rgba(37, 99, 235, 0.55)",
      },
      maxWidth: {
        container: "1180px",
        pricing: "1080px",
        footer: "1280px",
      },
    },
  },
  plugins: [],
};

export default config;

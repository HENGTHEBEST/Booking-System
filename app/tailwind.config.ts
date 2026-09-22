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
        background: "var(--background)",
        foreground: "var(--foreground)",
        bg: "#F9FAFB",
        surface: "#FFFFFF",
        surface2: "#F4F4F6",
        cream: "#F1E8D9",
        "cream-surface": "#FAF5EA",
        ink: "#09090B",
        muted: "#71717A",
        placeholder: "#A1A1AA",
        border: "#E4E4E7",
        "border-strong": "#D4D4D8",
        danger: "#BA1A1A",
      },
      fontFamily: {
        serif: ["var(--font-editorial-serif)", "serif"],
        display: ["var(--font-display-sans)", "sans-serif"],
        sans: ["var(--font-sans)", "sans-serif"],
      },
      borderRadius: {
        sm: "4px",
        DEFAULT: "4px",
        md: "8px",
      },
    },
  },
  plugins: [],
};
export default config;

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
        bg: "#FBF8FC",
        surface: "#FFFFFF",
        surface2: "#F0EDF1",
        surface3: "#EAE7EB",
        cream: "#F1E8D9",
        "cream-surface": "#FAF5EA",
        ink: "#1B1B1E",
        muted: "#47464A",
        faint: "#6E6D72",
        placeholder: "#78767B",
        border: "#E4E1E6",
        "border-strong": "#C8C5CA",
        danger: "#BA1A1A",
        champagne: "#C9A227",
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

import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        bg: "#FFFFFF",
        surface: "#F7F7F5",
        surface2: "#EDEDEA",
        ink: "#0A0A0A",
        muted: "#8A8A85",
        border: "#3A3A38",
        danger: "#B3261E",
      },
      fontFamily: {
        display: ["var(--font-display)", "serif"],
        sans: ["var(--font-sans)", "sans-serif"],
      },
      borderRadius: {
        sm: "2px",
        DEFAULT: "4px",
      },
    },
  },
  plugins: [],
};
export default config;

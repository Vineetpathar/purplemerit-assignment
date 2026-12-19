import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        cream: "#FFFBF6",
        sand: "#F8F0E9",
        line: "#E8E0D8",
        ink: "#171717",
        muted: "#6B7280",
        grape: "#7C3AED",
      },
      boxShadow: {
        card: "0 18px 50px rgba(60, 42, 20, 0.10)",
        soft: "0 8px 30px rgba(60, 42, 20, 0.08)",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-system", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;

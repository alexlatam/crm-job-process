import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Status badge colors
        wishlist: "#94a3b8",
        applied: "#60a5fa",
        screening: "#a78bfa",
        interview: "#f59e0b",
        offer: "#34d399",
        rejected: "#f87171",
        accepted: "#10b981",
        withdrawn: "#9ca3af",
      },
    },
  },
  plugins: [],
};

export default config;

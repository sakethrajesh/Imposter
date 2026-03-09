import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        accent: "var(--accent)",
        "accent-red": "var(--accent-red)",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      borderWidth: {
        3: "3px",
        4: "4px",
      },
      boxShadow: {
        brutal: "4px 4px 0 #0a0a0a",
        "brutal-sm": "2px 2px 0 #0a0a0a",
      },
    },
  },
  plugins: [],
};
export default config;

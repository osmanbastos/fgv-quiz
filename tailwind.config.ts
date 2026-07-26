import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef4ff",
          100: "#d9e6ff",
          500: "#2952e3",
          600: "#1f3fc9",
          700: "#1a35a3"
        }
      }
    }
  },
  plugins: []
};
export default config;

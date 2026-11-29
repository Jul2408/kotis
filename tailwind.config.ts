import type { Config } from "tailwindcss";

// In Tailwind CSS v4, theme tokens are defined in globals.css via @theme.
// This file only configures content scanning and plugins.
const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  plugins: [],
};

export default config;

import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/game/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/hud/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/mb/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: "#FFF6E8",
        blush: "#FFD6E0",
        mint: "#B8F0D4",
        mintDark: "#3FB98A",
        sky: "#B8D9FF",
        lemon: "#FFE566",
        coral: "#FF8B6A",
        lilac: "#D4C4FF",
        ink: "#3D2C5C",
        soft: "#6B5A80",
      },
      fontFamily: {
        display: ["Fredoka", "Trebuchet MS", "sans-serif"],
        body: ["Nunito", "Trebuchet MS", "sans-serif"],
      },
      boxShadow: {
        toy: "0 8px 0 rgba(61, 44, 92, 0.12)",
        "toy-sm": "0 4px 0 rgba(61, 44, 92, 0.1)",
      },
    },
  },
  plugins: [],
};

export default config;

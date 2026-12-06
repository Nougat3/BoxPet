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
        cream: "#FFF8EC",
        blush: "#FFD6E0",
        mint: "#B8F0D4",
        mintDark: "#3FB98A",
        sky: "#4FB3FF",
        lemon: "#FFE680",
        coral: "#FF7A3D",
        lilac: "#C9B6FF",
        ink: "#2B2540",
        soft: "#5A5FA8",
        paper: "#FFF8EC",
        minibox: "#FFC933",
        copper: "#D9822B",
        wood: "#B9753F",
      },
      fontFamily: {
        display: ["Fredoka", "Nunito", "Trebuchet MS", "sans-serif"],
        body: ["Nunito", "Trebuchet MS", "sans-serif"],
      },
      boxShadow: {
        toy: "0 8px 0 rgba(43, 37, 64, 0.12)",
        "toy-sm": "0 4px 0 rgba(43, 37, 64, 0.1)",
        glow: "0 0 24px rgba(255, 201, 51, 0.55)",
      },
    },
  },
  plugins: [],
};

export default config;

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
        forest: {
          DEFAULT: "#07140D",
          deep: "#07140D",
          rich: "#102317",
          surface: "#0C1A12",
          panel: "#13261B",
        },
        emerald: {
          dark: "#172B1D",
          muted: "#1E3525",
        },
        gold: {
          antique: "#C49A45",
          metallic: "#D5AE5B",
          champagne: "#E6C985",
          dim: "rgba(196, 154, 69, 0.25)",
          hairline: "rgba(196, 154, 69, 0.42)",
        },
        ivory: {
          DEFAULT: "#F2EEE3",
          muted: "#BDB9AA",
          subtle: "#8F8B7C",
        },
        border: {
          subtle: "#354333",
          gold: "rgba(196, 154, 69, 0.35)",
        },
      },
      fontFamily: {
        serif: ["var(--font-cormorant)", "Cormorant Garamond", "Georgia", "serif"],
        sans: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
      },
      backgroundImage: {
        "gold-gradient": "linear-gradient(135deg, #C49A45 0%, #D5AE5B 50%, #E6C985 100%)",
        "forest-radial": "radial-gradient(ellipse at top, #172B1D 0%, #07140D 70%)",
      },
      boxShadow: {
        gold: "0 0 0 1px rgba(196, 154, 69, 0.35), 0 10px 40px -10px rgba(0, 0, 0, 0.65)",
        panel: "0 20px 50px -20px rgba(0, 0, 0, 0.75)",
      },
      borderRadius: {
        luxury: "2px",
      },
    },
  },
  plugins: [],
};

export default config;

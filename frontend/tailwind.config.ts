import type { Config } from "tailwindcss"

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#6C63FF",
          50: "#EEEDFF",
          100: "#DDDBFF",
          200: "#BBB7FF",
          300: "#9993FF",
          400: "#7C75FF",
          500: "#6C63FF",
          600: "#5A52E0",
          700: "#4841C2",
          800: "#3630A3",
          900: "#242085",
        },
        accent: {
          DEFAULT: "#00D4FF",
          50: "#E0F9FF",
          100: "#B8F2FF",
          200: "#80EAFF",
          300: "#40E0FF",
          400: "#00D4FF",
          500: "#00B8E0",
          600: "#009CC0",
          700: "#0080A0",
          800: "#006480",
          900: "#004860",
        },
        success: { DEFAULT: "#00FF94", 50: "#E0FFF2", 500: "#00FF94" },
        alert: { DEFAULT: "#FF4757", 50: "#FFE8EA", 500: "#FF4757" },
        warning: { DEFAULT: "#FFB800", 50: "#FFF8E0", 500: "#FFB800" },
        dark: {
          DEFAULT: "#020209",
          100: "#0A0A1A",
          200: "#12122A",
          300: "#1A1A3A",
        },
        glass: {
          bg: "rgba(255,255,255,0.04)",
          border: "rgba(255,255,255,0.08)",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      maxWidth: {
        container: "1280px",
      },
      backdropBlur: {
        glass: "20px",
      },
      animation: {
        "pulse-glow": "pulseGlow 2s ease-in-out infinite",
        "float": "float 6s ease-in-out infinite",
        "drift": "drift 8s ease-in-out infinite",
        "aurora": "aurora 10s ease-in-out infinite",
        "network-pulse": "networkPulse 3s ease-in-out infinite",
        "data-flow": "dataFlow 2s linear infinite",
        "slide-up": "slideUp 0.3s ease-out",
        "fade-in": "fadeIn 0.3s ease-out",
        "shimmer": "shimmer 2s linear infinite",
        "count-up": "countUp 0.5s ease-out",
      },
      keyframes: {
        pulseGlow: {
          "0%, 100%": { opacity: "1", filter: "brightness(1)" },
          "50%": { opacity: "0.7", filter: "brightness(1.3)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-20px)" },
        },
        drift: {
          "0%, 100%": { transform: "translate(0, 0)" },
          "33%": { transform: "translate(30px, -30px)" },
          "66%": { transform: "translate(-20px, 20px)" },
        },
        aurora: {
          "0%, 100%": { transform: "translate(0, 0) scale(1)" },
          "25%": { transform: "translate(-50px, -30px) scale(1.1)" },
          "50%": { transform: "translate(50px, -20px) scale(0.95)" },
          "75%": { transform: "translate(-30px, 30px) scale(1.05)" },
        },
        networkPulse: {
          "0%, 100%": { r: "4", opacity: "1" },
          "50%": { r: "8", opacity: "0.5" },
        },
        dataFlow: {
          "0%": { strokeDashoffset: "0" },
          "100%": { strokeDashoffset: "-20" },
        },
        slideUp: {
          "0%": { transform: "translateY(10px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        countUp: {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
}

export default config

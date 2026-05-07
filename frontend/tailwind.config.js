/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "Poppins", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["Clash Display", "Satoshi", "Poppins", "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        resumeiq: {
          maroon: "#5B0E2D",
          burgundy: "#7A1238",
          navy: "#071120",
          black: "#0B0F19",
          pink: "#FF4D8D",
          purple: "#9B5CFF",
          cyan: "#4DEBFF",
          white: "#F5F7FA",
        },
      },
      boxShadow: {
        glow: "0 0 40px rgba(255, 77, 141, 0.28)",
        cyan: "0 0 42px rgba(77, 235, 255, 0.24)",
        purple: "0 0 50px rgba(155, 92, 255, 0.28)",
      },
      keyframes: {
        shimmer: {
          "0%": { transform: "translateX(-120%)" },
          "100%": { transform: "translateX(120%)" },
        },
        scan: {
          "0%": { transform: "translateY(-20%)", opacity: "0" },
          "20%": { opacity: "1" },
          "100%": { transform: "translateY(520%)", opacity: "0" },
        },
        pulseRing: {
          "0%": { transform: "scale(0.88)", opacity: "0.85" },
          "100%": { transform: "scale(1.45)", opacity: "0" },
        },
      },
      animation: {
        shimmer: "shimmer 2.4s linear infinite",
        scan: "scan 2.8s ease-in-out infinite",
        pulseRing: "pulseRing 2s ease-out infinite",
      },
    },
  },
  plugins: [],
};

import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: { 400:"#ff6b6b", 500:"#ff2020", 600:"#e50914", 700:"#c50812" },
        dark:  { 500:"#222", 600:"#1a1a1a", 700:"#161616", 800:"#0e0e0e", 900:"#080808" },
      },
      fontFamily: {
        display: ["'Orbitron'", "sans-serif"],
        body:    ["'Inter'", "sans-serif"],
      },
      animation: {
        "fade-in":  "fadeIn .4s ease forwards",
        "slide-up": "slideUp .5s ease forwards",
        "scale-in": "scaleIn .3s ease forwards",
      },
      keyframes: {
        fadeIn:  { "0%":{ opacity:"0" }, "100%":{ opacity:"1" } },
        slideUp: { "0%":{ opacity:"0", transform:"translateY(18px)" }, "100%":{ opacity:"1", transform:"translateY(0)" } },
        scaleIn: { "0%":{ opacity:"0", transform:"scale(0.95)" }, "100%":{ opacity:"1", transform:"scale(1)" } },
      },
    }
  },
  plugins: [],
};
export default config;

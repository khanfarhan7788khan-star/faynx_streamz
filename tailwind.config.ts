import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: { 400:"#ff6b6b", 500:"#ff2020", 600:"#e50914", 700:"#c81505", 900:"rgba(229,9,20,0.15)" },
        dark: { 500:"#222", 600:"#1a1a1a", 700:"#141414", 800:"#0d0d0d", 900:"#060606" }
      },
      fontFamily: {
        display: ["'Bebas Neue'", "sans-serif"],
        body: ["'Outfit'", "sans-serif"],
      },
      animation: {
        "fade-in": "fadeIn 0.4s ease-out forwards",
        "slide-up": "slideUp 0.4s ease-out forwards",
        "scale-in": "scaleIn 0.3s ease-out forwards",
        "pulse-brand": "pulseBrand 2s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: { "0%":{ opacity:"0" }, "100%":{ opacity:"1" } },
        slideUp: { "0%":{ opacity:"0", transform:"translateY(16px)" }, "100%":{ opacity:"1", transform:"translateY(0)" } },
        scaleIn: { "0%":{ opacity:"0", transform:"scale(0.95)" }, "100%":{ opacity:"1", transform:"scale(1)" } },
        pulseBrand: { "0%,100%":{ boxShadow:"0 0 20px rgba(229,9,20,0.3)" }, "50%":{ boxShadow:"0 0 40px rgba(229,9,20,0.6)" } },
      },
    }
  },
  plugins: [],
};
export default config;

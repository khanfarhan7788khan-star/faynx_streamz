import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: { 400:"#ff6b6b", 500:"#ff3b24", 600:"#e50914", 700:"#c81505" },
        dark: { 600:"#1a1a1a", 700:"#141414", 800:"#0d0d0d", 900:"#070707" }
      }
    }
  },
  plugins: []
};
export default config;

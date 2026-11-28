import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const config = [
  ...nextVitals,
  ...nextTypescript,
  { ignores: [".next/**", ".open-next/**", "node_modules/**", "next-env.d.ts"] },
  { rules: {
    "react-hooks/set-state-in-effect": "off",
    "react-hooks/purity": "off",
    "react/no-unescaped-entities": "off",
    "@typescript-eslint/no-explicit-any": "off",
    "@next/next/no-html-link-for-pages": "off",
  } },
];

export default config;

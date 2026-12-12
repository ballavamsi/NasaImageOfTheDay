// ESLint 9 flat config. Replaces .eslintrc.json ("extends": "next/core-web-vitals");
// eslint-config-next 16 ships flat config natively, so no FlatCompat needed.
import coreWebVitals from "eslint-config-next/core-web-vitals";

const config = [
  { ignores: [".next/**", "out/**", "node_modules/**"] },
  ...coreWebVitals,
];

export default config;

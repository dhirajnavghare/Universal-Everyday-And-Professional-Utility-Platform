import coreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const eslintConfig = [
  ...coreWebVitals,
  ...nextTypescript,
  {
    ignores: [
      ".next/**",
      "node_modules/**",
      "out/**",
      "coverage/**",
      "playwright-report/**",
      "test-results/**",
      "test-reports/**",
      ".auth-data/**",
      "next-env.d.ts",
      "public/pdf.worker.min.mjs",
    ],
  },
];

export default eslintConfig;

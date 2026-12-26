import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Release tooling runs as plain CommonJS Node scripts, where require() is correct.
  {
    files: ["scripts/**/*.js"],
    rules: {
      "@typescript-eslint/no-require-imports": "off",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    // @liteds/* package builds (npm run packages):
    "packages/*/dist/**",
    // Vue code: checked by vue-tsc (npm run typecheck).
    "packages/vue/**",
    // Svelte code: checked by svelte-check, also in npm run typecheck.
    "packages/svelte/**",
    // Astro code: checked by astro check (npm run typecheck).
    "packages/astro/**",
    // Angular code: checked by ngc (npm run typecheck).
    "packages/angular/**",
    // React Native code: checked by its own TypeScript setup (packages/react-native/CONTRIBUTING.md).
    "packages/react-native/**",
    // Drafts of scripts/port, not committed:
    ".port/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "deploy.js",
  ]),
]);

export default eslintConfig;

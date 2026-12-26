import { svelte } from "@sveltejs/vite-plugin-svelte";
import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    // Resolve the "@/..." alias from the nearest tsconfig.json natively (replaces vite-tsconfig-paths).
    tsconfigPaths: true,
  },
  test: {
    environment: "node",
    setupFiles: ["./vitest.setup.ts"],
    projects: [
      {
        extends: true,
        test: {
          name: "site",
          include: ["src/**/*.test.ts", "src/**/*.test.tsx", "scripts/**/*.test.ts", "figma-plugins/**/*.test.ts"],
        },
      },
      // Each framework package has its own project, with the plugin that compiles its files.
      {
        extends: true,
        plugins: [vue()],
        test: { name: "vue", include: ["packages/vue/**/*.test.ts"] },
      },
      {
        extends: true,
        plugins: [svelte()],
        // Bits UI has styles of its own, which need no Tailwind CSS.
        css: { postcss: { plugins: [] } },
        test: { name: "svelte", include: ["packages/svelte/**/*.test.ts"] },
      },
      {
        extends: true,
        test: { name: "angular", include: ["packages/angular/**/*.test.ts"], globalSetup: ["packages/angular/__tests__/compile.ts"] },
      },
      "packages/astro/vitest.config.ts",
    ],
  },
});

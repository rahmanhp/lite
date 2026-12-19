import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    // Resolve the "@/..." alias from tsconfig.json natively (replaces vite-tsconfig-paths).
    tsconfigPaths: true,
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts", "src/**/*.test.tsx", "scripts/**/*.test.ts", "figma-plugins/**/*.test.ts"],
    setupFiles: ["./vitest.setup.ts"],
  },
});

import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/postcss";
import { defineConfig } from "astro/config";

const src = fileURLToPath(new URL("../src", import.meta.url));

/** Every block and component of the package on plain Astro pages: `npx astro dev --root packages/astro/preview`. */
export default defineConfig({
  devToolbar: { enabled: false },
  vite: {
    css: { postcss: { plugins: [tailwindcss()] } },
    resolve: { noExternal: ["@liteds/icons-astro"], alias: [{ find: /^@\/components\//, replacement: `${src}/` }, { find: /^@\//, replacement: `${src}/` }] },
  },
});

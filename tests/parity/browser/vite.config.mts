import { resolve } from "node:path";
import tailwind from "@tailwindcss/postcss";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import vue from "@vitejs/plugin-vue";
import { defineConfig, type Plugin, type PluginOption } from "vite";

/**
 * Shows the blocks and the demos of `/preview` in React or in a framework package, one per page, for `compare.ts`:
 *
 *   PARITY=vue npx vite --config tests/parity/browser/vite.config.mts --port 4002
 *   http://localhost:4002/?item=blocks/cart  or  ?item=demos/ActionsPreview
 */
const framework = process.env.PARITY ?? "react";
const root = resolve(import.meta.dirname, "../../..");
const at = (path: string) => resolve(root, path);

const ALIASES: Record<string, Record<string, string>> = {
  react: { "@/content": at("src/content"), "@/components": at("src/components"), "@/lib": at("src/lib") },
  vue: { "@/content": at("src/content"), "@/components": at("packages/vue/src"), "@/lib/theme": at("src/lib/theme.ts"), "@/lib": at("packages/vue/src/lib") },
  svelte: { "@/content": at("src/content"), "@/components": at("packages/svelte/src"), "@/lib/theme": at("src/lib/theme.ts"), "@/lib": at("packages/svelte/src/lib") },
  // Compiled first: `npx ngc -p packages/angular/playground`.
  angular: {
    "@/content": at("packages/angular/.test/play/src/content"),
    "@/components": at("packages/angular/.test/play/packages/angular/src"),
    "@/lib": at("packages/angular/.test/play/packages/angular/src/lib"),
  },
};
const ENTRY: Record<string, string> = {
  react: "/tests/parity/browser/react.tsx",
  vue: "/packages/vue/playground/main.ts",
  svelte: "/packages/svelte/playground/main.ts",
  angular: "/packages/angular/playground/main.ts",
};
const PLUGINS: Record<string, PluginOption[]> = { react: [], vue: [vue()], svelte: [svelte({ configFile: false })], angular: [] };

const SVELTE_LIBRARIES = ["bits-ui", "@liteds/icons-svelte", "@xyflow/svelte", "paneforge", "@dnd-kit/svelte"];

/** `&ssr` puts the server's HTML in the page, which the entry then hydrates. */
const page: Plugin = {
  name: "parity-page",
  configureServer(server) {
    server.middlewares.use(async (request, response, next) => {
      const url = new URL(request.url ?? "/", "http://localhost");
      if (url.pathname !== "/") return next();
      try {
        const item = url.searchParams.get("item") ?? "";
        const html = url.searchParams.has("ssr") ? await (await server.ssrLoadModule(ENTRY[framework])).render(item) : "";
        // Angular looks for its mark as the first thing in the body.
        const mark = html.startsWith("<!--nghm-->") ? "<!--nghm-->" : "";
        const page = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${framework}</title></head><body>${mark}<div id="root">${html.slice(mark.length)}</div><script type="module" src="${ENTRY[framework]}"></script></body></html>`;
        response.setHeader("content-type", "text/html");
        response.end(await server.transformIndexHtml(url.pathname, page));
      } catch (error) {
        server.ssrFixStacktrace(error as Error);
        response.statusCode = 500;
        response.end((error as Error).stack);
      }
    });
  },
};

export default defineConfig({
  root,
  appType: "custom",
  cacheDir: at(`node_modules/.vite-parity-${framework}`),
  publicDir: at("public"),
  plugins: [page, ...PLUGINS[framework]],
  css: { postcss: { plugins: [tailwind()] } },
  resolve: { alias: ALIASES[framework] },
  define: { "process.env.NODE_ENV": '"development"' },
  server: { hmr: false, watch: { ignored: ["**/native/**", "**/.next/**"] } },
  // Svelte code in a package is compiled by the plugin, not bundled ahead.
  optimizeDeps: { entries: [ENTRY[framework].slice(1)], exclude: framework === "svelte" ? SVELTE_LIBRARIES : [] },
});

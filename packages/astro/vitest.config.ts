import { fileURLToPath } from "node:url";
import { getViteConfig } from "astro/config";

const here = fileURLToPath(new URL("./src", import.meta.url));
const site = fileURLToPath(new URL("../../src", import.meta.url));

/** `@/` is the own source in this package, and the site's in the React files the tests compare with. */
const aliases = {
  name: "liteds-aliases",
  enforce: "pre" as const,
  resolveId(this: { resolve: (id: string, importer?: string) => unknown }, id: string, importer?: string) {
    if (!id.startsWith("@/")) return null;
    const own = importer?.startsWith(fileURLToPath(new URL(".", import.meta.url)));
    return this.resolve(own ? `${here}/${id.slice(2).replace(/^components\//, "")}` : `${site}/${id.slice(2)}`, importer);
  },
};

export default getViteConfig(
  { plugins: [aliases], test: { name: "astro", include: ["__tests__/**/*.test.ts"], environment: "node", testTimeout: 30000, server: { deps: { inline: [/@liteds\/icons-astro/] } } } } as never,
  { root: fileURLToPath(new URL(".", import.meta.url)), configFile: false, logLevel: "error" },
);

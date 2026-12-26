import { createRequire } from "node:module";
import { join } from "node:path";

/** Angular templates need Angular's own compiler, so the files are compiled once before the tests (`globalSetup`). */
export default function setup() {
  const { compileAngular } = createRequire(import.meta.url)("../../../scripts/build-angular.js");
  const root = join(__dirname, "../.test");
  compileAngular({ dist: join(root, "dist"), stage: join(root, "src"), folders: ["lib", "ui", "blocks"], mode: "full" });
}

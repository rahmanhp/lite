/**
 * The demos of the internal page `/preview` and of the docs, as one flat folder (`.port/demos`, not in Git) without the
 * parts that only Next.js has. The port scripts read it, so every framework package can show the same demos.
 */
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { DEMOS, ROOT } from "./react";

const PREVIEW = join(ROOT, "src/app/preview");
const DOCS = join(ROOT, "src/components/docs");
const LIVE = ["live-agents", "live-chat", "live-effects", "live-effects-heavy", "live-inputs", "live-morphing", "live-navigation"];

function plain(source: string) {
  const moved: string[] = [];
  const text = source
    // `const X = dynamic(() => import("file").then((m) => m.X), { … });`
    .replace(/^(export )?const (\w+) = dynamic\(\(\) => import\("([^"]+)"\)\.then\(\((\w+)\) => \4\.(\w+)\)(?:, \{[\s\S]*?\})?\);\n/gm, (_, exported, name, from, _m, original) => {
      if (!name.endsWith("Loaded")) moved.push(`${exported ? "export" : "import"} { ${original} } from "${from}";`);
      else moved.push(`export { ${original} } from "${from}";`);
      return "";
    })
    .replace(/^export const \w+ = \(props: .*\) => <\w+Loaded .*\n/gm, "")
    .replace(/^import dynamic from "next\/dynamic";\n/m, "")
    .replace(/^import NextLink from "next\/link";\n/m, "")
    .replace(/(<\/?)NextLink/g, "$1a")
    .replaceAll('"@/components/docs/', '"./')
    .replaceAll('"./data-demos/', '"./');
  const imports = moved.join("\n");
  return text.startsWith('"use client";') ? text.replace('"use client";', `"use client";\n${imports}`) : `${imports}\n${text}`;
}

export function writeDemos() {
  rmSync(DEMOS, { recursive: true, force: true });
  mkdirSync(DEMOS, { recursive: true });
  const add = (dir: string, name: string) => writeFileSync(join(DEMOS, `${name}.tsx`), plain(readFileSync(join(dir, `${name}.tsx`), "utf8")));
  for (const file of readdirSync(PREVIEW)) if (file !== "page.tsx") add(PREVIEW, file.replace(".tsx", ""));
  for (const name of LIVE) add(DOCS, name);
  for (const name of ["people", "scenes", "view", "work"]) add(join(DOCS, "data-demos"), name);
  // This file only says which demos load on demand.
  writeFileSync(join(DEMOS, "live-data.tsx"), ["people", "view", "work"].map((name) => `export * from "./${name}";\n`).join(""));
}

/**
 * Writes the `.astro` file of every Preact component that has a state of its own: it draws the component on the server
 * and wakes it up in the browser (`packages/astro/src/lib/island`). Files that exist are left alone.
 *
 *   npx tsx scripts/port/astro-island.ts [ui/calendar …] [--force]
 */
import { existsSync, globSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import ts from "typescript";

const ROOT = join(process.cwd(), "packages/astro");
const force = process.argv.includes("--force");
const only = process.argv.slice(2).filter((arg) => !arg.startsWith("--"));
/** Pieces to build a Preact component of your own with: they take functions or a media element, so they have no `.astro`. */
const PREACT_ONLY = new Set(["ui/chart-parts", "ui/media-controls", "ui/command"]);

const OPTIONS: Record<string, string> = {
  TextMorph: `children: "text"`,
  TextReveal: `children: "text"`,
  TextScramble: `children: "text"`,
  AnimatedList: `children: "items"`,
  Carousel: `children: "items"`,
  SortableList: `show: { renderItem: { items: ["items", "defaultItems"], by: "id" } }`,
  Kanban: `show: { renderCard: { items: ["cards", "defaultCards"], by: "id" } }`,
  Leaderboard: `show: { renderEnd: { items: ["entries"], by: "id" } }`,
  ConversationList: `show: { menu: { items: ["items"], by: "id" } }`,
};
/** Callbacks whose names don't say which prop they change. */
const CHANGES: Record<string, string> = { "Calendar.onSelect": "selected" };

const config = ts.parseJsonConfigFileContent(ts.readConfigFile(join(ROOT, "tsconfig.json"), ts.sys.readFile).config, ts.sys, ROOT);
const files = globSync(join(ROOT, "src/{ui/*/preact.tsx,blocks/*.tsx}"));
const program = ts.createProgram(files, { ...config.options, noEmit: true });
const checker = program.getTypeChecker();
const kebab = (name: string) => name.replace(/(?<=[a-z\d])[A-Z]|(?<=[A-Z])[A-Z](?=[a-z])/g, "-$&").toLowerCase();

for (const file of files) {
  const isBlock = file.includes("/blocks/");
  const folder = dirname(file);
  const key = isBlock ? `blocks/${basename(file, ".tsx")}` : `ui/${basename(folder)}`;
  if (PREACT_ONLY.has(key) || (only.length && !only.includes(key))) continue;
  const source = program.getSourceFile(file)!;
  for (const symbol of checker.getExportsOfModule(checker.getSymbolAtLocation(source)!)) {
    const { name } = symbol;
    const target = join(folder, `${name}.astro`);
    if (!/^[A-Z][a-z]/.test(name) || (isBlock && name !== basename(file, ".tsx")) || (existsSync(target) && !force)) continue;
    const signature = checker.getTypeOfSymbolAtLocation(symbol, source).getCallSignatures()[0];
    if (!signature) continue;
    const doc = (symbol.declarations?.[0] && /\/\*\*[\s\S]*?\*\/\s*$/.exec(source.text.slice(symbol.declarations[0].getFullStart(), symbol.declarations[0].getStart(source)))?.[0].trim()) || "";
    const parameter = signature.parameters[0];
    const events: string[] = [];
    for (const prop of parameter ? checker.getTypeOfSymbolAtLocation(parameter, source).getProperties() : []) {
      const declared = prop.declarations?.[0]?.getSourceFile().fileName ?? "";
      if (!/^on[A-Z]/.test(prop.name) || declared.includes("node_modules")) continue;
      const optional = Boolean(prop.flags & ts.SymbolFlags.Optional);
      const changes = CHANGES[`${name}.${prop.name}`];
      if (changes || /Change$/.test(prop.name) || !optional) events.push(changes ? `${prop.name}:${changes}` : prop.name);
    }
    const options = [events.length ? `events: ${JSON.stringify(events).replaceAll('","', '", "')}` : "", OPTIONS[name] ?? ""].filter(Boolean).join(", ");
    const tag = `liteds-${kebab(name)}`;
    const from = isBlock ? `./${name}.tsx` : "./preact";
    const same = isBlock ? `./${name}.tsx` : "./preact";
    writeFileSync(
      target,
      `---
import { island, type IslandProps } from "@/lib/island/server";
import { ${name} as View } from "${from}";

${doc ? `${doc}\n` : ""}type Props = IslandProps<typeof View>;

const { html, ...host } = await island(Astro, View${options ? `, { ${options} }` : ""});
---

<${tag} {...host}
  ><Fragment set:html={html} /><script>
    import { define } from "@/lib/island/client";
    import { ${name} } from "${same}";

    define("${tag}", ${name});
  </script></${tag}
>
`,
    );
    console.log(key, name, events.join(" "));
  }
}

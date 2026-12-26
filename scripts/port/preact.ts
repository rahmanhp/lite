/**
 * First draft of the Preact files that run inside the interactive Astro components and blocks (`packages/astro`): nearly the
 * React file, with other imports. What needs no rendering (variants, labels, types, helpers) moves to `<name>.ts`, which
 * the `.astro` files share.
 *
 *   npx tsx scripts/port/preact.ts            # every file that is not there yet
 *   npx tsx scripts/port/preact.ts ui/button  # some, keeping files that exist (add --force to write over them)
 */
import ts from "typescript";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { BLOCKS, getProgram, isExported, listSources, ROOT, UI } from "./react";
import { pascal } from "./names";

const OUT = join(ROOT, "packages/astro/src");
/** Written by hand on another library than the React file; the codemod leaves them alone. */
export const BY_HAND = new Set([
  "calendar", "command", "combobox", "input-otp", "kanban", "sortable-list", "morphing-dialog", "queue", "text-morph", "voice-orb", "resizable",
  "workflow-canvas",
]);

type Item = { node: ts.Statement; names: string[]; exported: boolean; shared: boolean; uses: Set<string>; text: string };
type Module = { kind: "ui" | "blocks"; name: string; source: ts.SourceFile; items: Item[]; imports: Map<string, { from: string; name: string; type: boolean }> };

const VIEW_TYPES = /^(ComponentProps|ComponentPropsWithoutRef|ComponentType|Ref|RefObject|VariantProps|HTMLAttributes|SVGProps|ElementType|KeyboardEvent|PointerEvent|MouseEvent)$/;

const namesOf = (node: ts.Statement): string[] => {
  if (ts.isVariableStatement(node))
    return node.declarationList.declarations.flatMap((d) => {
      const out: string[] = [];
      const walk = (n: ts.BindingName) => (ts.isIdentifier(n) ? out.push(n.text) : n.elements.forEach((e) => ts.isBindingElement(e) && walk(e.name)));
      walk(d.name);
      return out;
    });
  const name = (node as unknown as { name?: ts.Identifier }).name;
  return name ? [name.text] : [];
};

const modules = new Map<string, Module>();
export function load(kind: "ui" | "blocks", name: string): Module {
  const key = `${kind}/${name}`;
  const known = modules.get(key);
  if (known) return known;
  const dir = kind === "ui" ? UI : BLOCKS;
  const file = [`${name}.tsx`, `${name}.ts`].map((f) => join(dir, f)).find(existsSync)!;
  getProgram().getTypeChecker(); // sets the parents
  const source = getProgram().getSourceFile(file)!;
  const mod: Module = { kind, name, source, items: [], imports: new Map() };
  modules.set(key, mod);
  for (const node of source.statements) {
    if (ts.isImportDeclaration(node)) {
      const from = (node.moduleSpecifier as ts.StringLiteral).text;
      const clause = node.importClause;
      if (clause?.name) mod.imports.set(clause.name.text, { from, name: "default", type: clause.isTypeOnly });
      const bindings = clause?.namedBindings;
      if (bindings && ts.isNamedImports(bindings))
        for (const el of bindings.elements)
          mod.imports.set(el.name.text, { from, name: (el.propertyName ?? el.name).text, type: Boolean(clause?.isTypeOnly || el.isTypeOnly) });
      if (bindings && ts.isNamespaceImport(bindings)) mod.imports.set(bindings.name.text, { from, name: "*", type: false });
      continue;
    }
    if (ts.isExpressionStatement(node) && ts.isStringLiteral(node.expression)) continue;
    const uses = new Set<string>();
    let shared = !ts.isExportDeclaration(node);
    const walk = (n: ts.Node) => {
      if (ts.isJsxOpeningLikeElement(n) || ts.isJsxFragment(n)) shared = false;
      if (ts.isIdentifier(n)) {
        const parent = n.parent;
        const label = (ts.isPropertyAccessExpression(parent) && parent.name === n) || (ts.isPropertyAssignment(parent) && parent.name === n);
        if (!label) uses.add(n.text);
      }
      ts.forEachChild(n, walk);
    };
    walk(node);
    const names = namesOf(node);
    if (names.some((n) => /^use[A-Z]/.test(n))) shared = false;
    for (const use of uses) {
      const from = mod.imports.get(use);
      if (!from) continue;
      if (from.from === "react" && !(from.type && !VIEW_TYPES.test(from.name))) shared = false;
      if (!["react", "@/lib/cn", "class-variance-authority"].includes(from.from) && !from.from.startsWith("./") && !from.from.startsWith("@/components")) shared = false;
      if (from.name === "VariantProps") shared = false;
    }
    if (kind === "blocks") shared = false;
    // Something that changes stays with the code that changes it.
    if (ts.isVariableStatement(node) && node.declarationList.flags & ts.NodeFlags.Let) shared = false;
    mod.items.push({ node, names, exported: isExported(node), shared, uses, text: node.getFullText().replace(/^\s*\n/, "") });
  }
  return mod;
}

const target = (from: string) => {
  const ui = /^(?:\.\/|@\/components\/ui\/)([\w-]+)$/.exec(from);
  return ui ? ui[1] : null;
};

let settled = false;
/** A statement stays in the shared file only when all it uses is there too. */
function settle() {
  if (settled) return;
  settled = true;
  for (const name of listSources(UI)) load("ui", name);
  for (const name of listSources(BLOCKS)) load("blocks", name);
  for (let changed = true; changed; ) {
    changed = false;
    for (const mod of modules.values())
      for (const item of mod.items) {
        if (!item.shared) continue;
        for (const use of item.uses) {
          const own = mod.items.find((other) => other !== item && other.names.includes(use));
          const from = mod.imports.get(use);
          const theirs = from && target(from.from) ? modules.get(`ui/${target(from.from)}`)?.items.find((other) => other.names.includes(from.name)) : undefined;
          if ((own && !own.shared) || (theirs && !theirs.shared)) {
            item.shared = false;
            changed = true;
            break;
          }
        }
      }
  }
}
const isShared = (name: string, symbol: string) => modules.get(`ui/${name}`)?.items.some((item) => item.shared && item.names.includes(symbol)) ?? false;
export const hasView = (name: string) => load("ui", name).items.some((item) => !item.shared);
export const hasShared = (name: string) => load("ui", name).items.some((item) => item.shared);

const lowerFirst = (name: string) => name[0].toLowerCase() + name.slice(1);

/** The import lines for what a part of the file uses. */
export function importsFor(mod: Module, items: Item[], view: boolean): { lines: string[]; icons: string[] } {
  const own = mod.kind === "ui" ? new Set(mod.items.filter((item) => item.shared).flatMap((item) => item.names)) : new Set<string>();
  const uses = new Set(items.flatMap((item) => [...item.uses]));
  const groups = new Map<string, Set<string>>();
  const icons: string[] = [];
  const add = (from: string, what: string) => (groups.get(from) ?? groups.set(from, new Set()).get(from)!).add(what);
  for (const use of uses) {
    const from = mod.imports.get(use);
    if (!from) continue;
    const word = `${from.type ? "type " : ""}${from.name === use ? use : `${from.name} as ${use}`}`;
    const ui = target(from.from);
    if (from.from === "react") {
      if (from.name === "ReactNode") add("@/lib/content", "type Content");
      else if (from.name === "useId") add("@/lib/id", word);
      else if (from.name === "ComponentProps") add("@/lib/props", word);
      else add("preact/compat", word);
    } else if (from.from === "react-dom") add("preact/compat", word);
    else if (from.from === "radix-ui") add("@/lib/primitives", word);
    else if (from.from === "@liteds/icons-react") {
      if (from.type) add("@/lib/icon", word);
      else {
        add("@liteds/icons", lowerFirst(from.name));
        icons.push(`const ${use} = createIcon(${lowerFirst(from.name)});`);
      }
    } else if (ui) {
      const shared = isShared(ui, from.name);
      const base = mod.kind === "ui" ? `../${ui}` : `@/components/ui/${ui}`;
      add(shared ? `${base}/${ui}` : `${base}/preact`, word);
    } else if (from.name === "default") groups.set(from.from, new Set([`default:${use}`]));
    else add(from.from, word);
  }
  if (icons.length) add("@/lib/icon", "createIcon");
  if (items.some((item) => /\bReact\.ReactNode\b/.test(item.text))) add("@/lib/content", "type Content");
  if (view && uses.has("SVGProps") && uses.has("ComponentType")) {
    // `ComponentType<SVGProps<SVGSVGElement>>` becomes `LiteIcon`.
    for (const word of ["SVGProps", "ComponentType"]) groups.get("preact/compat")?.delete(`type ${word}`);
    add("@/lib/icon", "type LiteIcon");
  }
  if (view) {
    for (const item of mod.items) if (item.shared) for (const name of item.names) if (uses.has(name)) add(`./${mod.name}`, ts.isTypeAliasDeclaration(item.node) || ts.isInterfaceDeclaration(item.node) ? `type ${name}` : name);
  }
  void own;
  const rank = (from: string) => (from.startsWith("./") ? 3 : from.startsWith("../") ? 2 : from.startsWith("@/") ? 1 : 0);
  const lines = [...groups]
    .filter(([, words]) => words.size)
    .sort(([a], [b]) => rank(a) - rank(b) || (a < b ? -1 : 1))
    .map(([from, words]) => {
      const list = [...words].sort((a, b) => a.replace("type ", "").localeCompare(b.replace("type ", "")));
      if (list[0].startsWith("default:")) return `import ${list[0].slice(8)} from "${from}";`;
      if (list.every((word) => word.startsWith("type "))) return `import type { ${list.map((word) => word.slice(5)).join(", ")} } from "${from}";`;
      return `import { ${list.join(", ")} } from "${from}";`;
    });
  return { lines, icons };
}

/** The leading comment of the file belongs to what comes first in the shared file. */
export function printShared(name: string) {
  settle();
  const mod = load("ui", name);
  const items = mod.items.filter((item) => item.shared);
  if (!items.length) return null;
  const viewUses = new Set(mod.items.filter((item) => !item.shared).flatMap((item) => [...item.uses]));
  const { lines } = importsFor(mod, items, false);
  const body = items.map((item) => {
    if (item.exported || !item.names.some((n) => viewUses.has(n) || /^[A-Z]/.test(n))) return item.text;
    const start = item.node.getStart() - item.node.getFullStart();
    const full = item.node.getFullText();
    return (full.slice(0, start) + "export " + full.slice(start)).replace(/^\s*\n/, "");
  });
  return `${lines.join("\n")}${lines.length ? "\n\n" : ""}${body.join("\n").trim().replace(/\bReactNode\b/g, "Content")}\n`;
}

export function printView(kind: "ui" | "blocks", name: string) {
  settle();
  const mod = load(kind, name);
  const items = mod.items.filter((item) => !item.shared);
  if (!items.length) return null;
  const { lines, icons } = importsFor(mod, items, true);
  const body = items
    .map((item) => item.text)
    .join("\n")
    .trim()
    // Preact types only `currentTarget`; for these it is the same element.
    .replace(/\bevent\.target\.(value|checked|files|selectionStart|selectionEnd|select)\b/g, "event.currentTarget.$1")
    .replace(/\bevent\.(clipboardData|dataTransfer)\b/g, "event.$1!")
    .replace(/\bnativeEvent\.isComposing\b/g, "isComposing")
    .replace(/\bonDoubleClick\b/g, "onDblClick")
    .replace(/\bspellCheck\b/g, "spellcheck")
    .replace(/ suppressHydrationWarning\b/g, "")
    .replace(/\bClipboardEvent(?!<)\b/g, "ClipboardEvent<HTMLElement>")
    .replace(/\b(React\.)?ReactNode\b/g, "Content")
    .replace(/ComponentType<SVGProps<SVGSVGElement>>/g, "LiteIcon");
  return `/** @jsxImportSource preact */\n${lines.join("\n")}\n\n${icons.length ? `${icons.join("\n")}\n\n` : ""}${body}\n`;
}

if (process.argv[1]?.endsWith("preact.ts")) {
  const args = process.argv.slice(2).filter((arg) => !arg.startsWith("--"));
  const force = process.argv.includes("--force");
  const wanted = args.length ? args : [...listSources(UI).map((n) => `ui/${n}`), ...listSources(BLOCKS).map((n) => `blocks/${n}`)];
  const write = (file: string, text: string | null) => {
    const path = join(OUT, file);
    if (!text || (existsSync(path) && !force)) return;
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, text);
  };
  for (const key of wanted) {
    const [kind, name] = key.split("/") as ["ui" | "blocks", string];
    if (kind === "blocks") write(`blocks/${pascal(name)}.tsx`, printView(kind, name));
    else {
      write(`ui/${name}/${name}.ts`, printShared(name));
      if (!BY_HAND.has(name)) write(`ui/${name}/preact.tsx`, printView(kind, name));
    }
  }
}

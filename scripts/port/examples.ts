/**
 * The code examples of the docs (the `tsx` fence of every `components/web` page) as one component per file in
 * `.port/examples` (not in Git), so the port scripts can read them. An example leaves out what a reader has to bring,
 * such as `items` and `setItems`; those are filled in here and listed in `placeholders`, to be left out again.
 */
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";
import { EXAMPLES, ROOT, UI } from "./react";

const PAGES = join(ROOT, "src/content/docs/components/web");
const FILLED = "// placeholders:";

/** Where every part of Lite and every icon comes from, for examples that don't say so. */
function sourcesOfParts() {
  const from = new Map<string, string>();
  for (const file of readdirSync(UI).filter((f) => f.endsWith(".tsx"))) {
    const text = readFileSync(join(UI, file), "utf8");
    for (const [, name] of text.matchAll(/^export (?:const|function) ([A-Z]\w+)/gm)) from.set(name, `@/components/ui/${file.slice(0, -4)}`);
    for (const [, names] of text.matchAll(/^export \{([^}]+)\}/gm)) for (const name of names.split(",")) if (name.trim()) from.set(name.trim(), `@/components/ui/${file.slice(0, -4)}`);
  }
  return from;
}

const parse = (text: string) => ts.createSourceFile("example.tsx", text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);

/** The names that are used and declared nowhere. */
function unknownNames(text: string) {
  const used = new Set<string>();
  const known = new Set(["undefined", "navigator", "window", "document", "console", "Math", "Date", "Intl", "Object", "Array", "String", "Number", "Promise"]);
  const visit = (node: ts.Node) => {
    const { parent } = node;
    if (ts.isIdentifier(node)) {
      if ((ts.isVariableDeclaration(parent) || ts.isParameter(parent) || ts.isBindingElement(parent) || ts.isFunctionDeclaration(parent) || ts.isImportSpecifier(parent)) && parent.name === node) known.add(node.text);
      else if (ts.isPropertyAccessExpression(parent) && parent.name === node) return;
      else if (ts.isPropertyAssignment(parent) && parent.name === node) return;
      else if (ts.isJsxAttribute(parent) || ts.isTypeReferenceNode(parent) || ts.isJsxNamespacedName(parent)) return;
      else if ((ts.isJsxOpeningLikeElement(parent) || ts.isJsxClosingElement(parent)) && /^[a-z]/.test(node.text)) return;
      else used.add(node.text);
    }
    ts.forEachChild(node, visit);
  };
  visit(parse(text));
  return [...used].filter((name) => !known.has(name));
}

export function writeExamples() {
  rmSync(EXAMPLES, { recursive: true, force: true });
  mkdirSync(EXAMPLES, { recursive: true });
  const parts = sourcesOfParts();
  for (const page of readdirSync(PAGES)) {
    const code = readFileSync(join(PAGES, page), "utf8").match(/^```tsx\n([\s\S]*?)^```/m)?.[1];
    if (!code) continue;
    const imports = [...code.matchAll(/^import [\s\S]*?;\n/gm)].map((m) => m[0]);
    const body = imports.reduce((text, line) => text.replace(line, ""), code).trim();
    const start = body.search(/^[<{]/m);
    const inside = `function Example() {\n${body.slice(0, start)}\nreturn (<>\n${body.slice(start)}\n</>);\n}\n`;
    const names = unknownNames(imports.join("") + inside);
    const filled: string[] = [];
    const states: string[] = [];
    const outside: string[] = [];
    for (const name of names) {
      const from = parts.get(name);
      const state = name.match(/^set([A-Z])(\w*)$/);
      const own = state && state[1].toLowerCase() + state[2];
      if (from) imports.push(`import { ${name} } from "${from}";\n`);
      else if (/^use[A-Z]/.test(name) && ["useState", "useRef", "useEffect", "useId", "useMemo"].includes(name)) imports.push(`import { ${name} } from "react";\n`);
      else if (/StrokeIcon$|SolidIcon$/.test(name)) imports.push(`import { ${name} } from "@liteds/icons-react";\n`);
      else if (own) {
        states.push(`const [${own}, ${name}] = useState<any>(null);\n`);
        filled.push(own);
      } else if (!names.includes(`set${name[0].toUpperCase()}${name.slice(1)}`)) {
        outside.push(`declare const ${name}: any;\n`);
        filled.push(name);
      }
    }
    if (states.length && !imports.some((line) => line.includes("useState"))) imports.push(`import { useState } from "react";\n`);
    const text = `${FILLED} ${filled.join(" ")}\n${imports.join("")}\n${outside.join("")}\n${inside.replace("{\n", `{\n${states.join("")}`).replace("function", "export function")}`;
    writeFileSync(join(EXAMPLES, page.replace(".mdx", ".tsx")), text);
  }
}

/** What an example needs and doesn't show: `["items", "send"]`. */
export const placeholders = (name: string) =>
  readFileSync(join(EXAMPLES, `${name}.tsx`), "utf8").split("\n")[0].replace(FILLED, "").trim().split(" ").filter(Boolean);

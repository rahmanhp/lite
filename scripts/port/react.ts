/**
 * Reads the React source (`src/components`) for the port scripts: which components, props, state, refs and helpers a
 * file has. Knows nothing about the framework it is ported to, so `vue.ts` and later printers share it.
 */
import ts from "typescript";
import { join, relative, resolve } from "node:path";
import { existsSync, readdirSync } from "node:fs";

export const ROOT = resolve(__dirname, "../..");
export const UI = join(ROOT, "src/components/ui");
export const BLOCKS = join(ROOT, "src/components/blocks");

/** Written by `demos.ts`. */
export const DEMOS = join(ROOT, ".port/demos");
/** Written by `examples.ts`. */
export const EXAMPLES = join(ROOT, ".port/examples");

export const listSources = (dir: string) =>
  readdirSync(dir)
    .filter((f) => /\.tsx?$/.test(f) && f !== "index.ts")
    .map((f) => f.replace(/\.tsx?$/, ""))
    .sort();

let program: ts.Program | undefined;
export function getProgram() {
  if (program) return program;
  const config = ts.readConfigFile(join(ROOT, "tsconfig.json"), ts.sys.readFile).config;
  const options = ts.parseJsonConfigFileContent({ ...config, include: [], files: [] }, ts.sys, ROOT).options;
  const files = [UI, BLOCKS, DEMOS, EXAMPLES].filter(existsSync).flatMap((dir) => readdirSync(dir).filter((f) => /\.tsx?$/.test(f)).map((f) => join(dir, f)));
  program = ts.createProgram(files, { ...options, noEmit: true, incremental: false });
  return program;
}

export type Param = { prop: string; local: string; initializer?: ts.Expression; symbol: ts.Symbol };
export type ComponentInfo = {
  name: string;
  exported: boolean;
  doc: string;
  node: ts.FunctionDeclaration;
  params: Param[];
  /** `...props` */
  rest?: ts.Symbol;
  /** `(props: X)` that is not destructured */
  whole?: ts.Symbol;
  propsType?: ts.Type;
  propsTypeNode?: ts.TypeNode;
  body: ts.Statement[];
};
export type ModuleInfo = {
  file: string;
  name: string;
  source: ts.SourceFile;
  imports: ts.ImportDeclaration[];
  components: ComponentInfo[];
  /** Everything that is not an import or a component, in order. */
  rest: ts.Statement[];
};

export const hasJsx = (node: ts.Node): boolean =>
  ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node) || ts.isJsxFragment(node) || Boolean(ts.forEachChild(node, (c) => hasJsx(c) || undefined));

export const isExported = (node: ts.Node) => ts.canHaveModifiers(node) && Boolean(ts.getModifiers(node)?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword));

export function docOf(node: ts.Node, source: ts.SourceFile) {
  const ranges = ts.getLeadingCommentRanges(source.text, node.getFullStart()) ?? [];
  const last = ranges[ranges.length - 1];
  return last && source.text.startsWith("/**", last.pos) ? source.text.slice(last.pos, last.end) : "";
}

export function readModule(file: string): ModuleInfo {
  const checker = getProgram().getTypeChecker();
  const source = getProgram().getSourceFile(file);
  if (!source) throw new Error(`Not in the program: ${file}`);
  const out: ModuleInfo = { file, name: relative(join(file, ".."), file).replace(/\.tsx?$/, ""), source, imports: [], components: [], rest: [] };
  for (const node of source.statements) {
    if (ts.isImportDeclaration(node)) out.imports.push(node);
    else if (ts.isExpressionStatement(node) && ts.isStringLiteral(node.expression)) continue;
    else if (ts.isFunctionDeclaration(node) && node.name && /^[A-Z]/.test(node.name.text) && node.body) {
      const info: ComponentInfo = { name: node.name.text, exported: isExported(node), doc: docOf(node, source), node, params: [], body: [...node.body.statements] };
      const [param] = node.parameters;
      if (param) {
        info.propsType = checker.getTypeAtLocation(param);
        info.propsTypeNode = param.type;
        if (ts.isObjectBindingPattern(param.name)) {
          for (const el of param.name.elements) {
            const symbol = checker.getSymbolAtLocation(el.name)!;
            if (el.dotDotDotToken) info.rest = symbol;
            else info.params.push({ prop: (el.propertyName ?? el.name).getText().replace(/^"|"$/g, ""), local: el.name.getText(), initializer: el.initializer, symbol });
          }
        } else info.whole = checker.getSymbolAtLocation(param.name);
      }
      out.components.push(info);
    } else out.rest.push(node);
  }
  return out;
}

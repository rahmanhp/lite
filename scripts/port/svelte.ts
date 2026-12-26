/**
 * Ports React components and blocks to Svelte 5, as a first draft that is then finished by hand:
 *
 *   npx tsx scripts/port/svelte.ts ui/tag-input blocks/cart    (or `ui`, `blocks` for all of them)
 *
 * `examples/button` writes the example of a docs page to `packages/svelte/examples`, and `demos/actions` a demo of
 * `/preview` to `packages/svelte/playground/demos`.
 *
 * It writes to `packages/svelte/src`. What it could not translate, or what needs a second look (a value read after it
 * was set is the new one in Svelte and the old one in React), is printed. Files that are already there are kept unless
 * `--overwrite` is given. The rules are in `packages/svelte/CONTRIBUTING.md`.
 */
import ts from "typescript";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { format } from "prettier";
import { writeDemos } from "./demos";
import { placeholders, writeExamples } from "./examples";
import { BLOCKS, DEMOS, EXAMPLES, ROOT, UI, getProgram, hasJsx, isExported, listSources, readModule, type ComponentInfo, type ModuleInfo } from "./react";
import { EVENTS, HTML_ATTRS, UNITLESS, VOID_TAGS, kebab, lowerFirst, pascal } from "./names";

const OUT = join(ROOT, "packages/svelte/src");
const checker = () => getProgram().getTypeChecker();
const K = ts.SyntaxKind;

type Binding =
  | { kind: "text"; text: string }
  | { kind: "setter"; state: string }
  | { kind: "ref" } // `useRef`: `x.current` is `x`
  | { kind: "rest"; name: string }
  | { kind: "children" }
  | { kind: "snippet" } // a constant or a function with JSX: a snippet of the same name
  | { kind: "primitive"; tag: string } // `asChild ? Slot.Root : "button"`
  | { kind: "callback"; setter: string; local: string };

const unwrap = (node: ts.Expression): ts.Expression =>
  ts.isParenthesizedExpression(node) || ts.isAsExpression(node) || ts.isNonNullExpression(node) || ts.isSatisfiesExpression(node) ? unwrap(node.expression) : node;
const isJsx = (node: ts.Node) => ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node) || ts.isJsxFragment(node);
const isNull = (node: ts.Expression) => {
  const n = unwrap(node);
  return n.kind === K.NullKeyword || n.kind === K.FalseKeyword || (ts.isIdentifier(n) && n.text === "undefined") || (ts.isStringLiteral(n) && n.text === "");
};
const isNodeType = (text: string) => /\b(ReactNode|ReactElement|JSX\.Element|Element\b.*ReactNode)/.test(text) && !/=>/.test(text);
const isFn = (node: ts.Node): node is ts.ArrowFunction | ts.FunctionExpression => ts.isArrowFunction(node) || ts.isFunctionExpression(node);
const returnsIn = (body: ts.Node): boolean => {
  let found = false;
  const visit = (n: ts.Node) => {
    if (ts.isReturnStatement(n)) found = true;
    else if (!ts.isFunctionLike(n)) ts.forEachChild(n, visit);
  };
  visit(body);
  return found;
};
const isCallTo = (node: ts.Node | undefined, name: string): node is ts.CallExpression =>
  Boolean(node && ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === name);

const ELEMENTS: Record<string, string> = {
  button: "HTMLButtonAttributes", input: "HTMLInputAttributes", a: "HTMLAnchorAttributes", textarea: "HTMLTextareaAttributes", form: "HTMLFormAttributes",
  img: "HTMLImgAttributes", iframe: "HTMLIframeAttributes", canvas: "HTMLCanvasAttributes", table: "HTMLTableAttributes", th: "HTMLThAttributes",
  td: "HTMLTdAttributes", label: "HTMLLabelAttributes", video: "HTMLVideoAttributes", audio: "HTMLAudioAttributes", ol: "HTMLOlAttributes",
  li: "HTMLLiAttributes", select: "HTMLSelectAttributes", time: "HTMLTimeAttributes",
};
const TAG_TYPES: Record<string, string> = {
  div: "HTMLDivElement", span: "HTMLSpanElement", p: "HTMLParagraphElement", ul: "HTMLUListElement", h1: "HTMLHeadingElement", h2: "HTMLHeadingElement",
  h3: "HTMLHeadingElement", dl: "HTMLDListElement", thead: "HTMLTableSectionElement", tbody: "HTMLTableSectionElement", tfoot: "HTMLTableSectionElement",
  tr: "HTMLTableRowElement", caption: "HTMLTableCaptionElement", pre: "HTMLPreElement", hr: "HTMLHRElement",
};
const HOOKS = new Set(["useEffect", "useLayoutEffect"]);
/** Radix parts with another name in Bits UI. */
const BITS_NS: Record<string, string> = { HoverCard: "LinkPreview" };
const BITS_PART: Record<string, string> = { Label: "GroupHeading" };
const BITS_BIND = new Set(["open", "value", "checked", "pressed"]);
const EVENT_TYPES = /^(?:React\.)?(ChangeEvent|FormEvent|KeyboardEvent|PointerEvent|MouseEvent|FocusEvent|ClipboardEvent|DragEvent|WheelEvent|TouchEvent|SyntheticEvent|UIEvent|AnimationEvent|TransitionEvent)$/;
const FOCUSABLE = new Set(["input", "textarea", "button", "select", "a"]);
const BLOCK_PARENTS = new Set(["ul", "ol", "table", "thead", "tbody", "tfoot", "tr", "dl", "select", "svg", "g", "form", "section", "article", "header", "footer", "main", "aside", "nav", "figure", "fieldset"]);
const BLOCK_CHILD = /^\s*<(div|p|ul|ol|li|table|section|article|header|footer|main|aside|nav|h[1-6]|form|dl|figure|pre|hr|fieldset)\b/;

type Scope = { snippets: string[] };
type Entry = { names: string[]; text: string; decl?: string };

class Printer {
  bindings = new Map<ts.Symbol, Binding>();
  reactive = new Set<ts.Symbol>();
  imports = new Map<string, Set<string>>();
  todo: string[] = [];
  contexts = new Set<string>();
  scopes: Scope[] = [{ snippets: [] }];
  names = new Set<string>();
  component?: ComponentInfo;
  target: "module" | "component" = "component";
  states = new Map<string, ts.Symbol>();
  childrenName = "children";
  usesChildren = false;
  usesRef = false;
  refOff = false;
  restSymbol?: ts.Symbol;
  liftedInModule = false;

  constructor(public module: ModuleInfo, public isBlock: boolean) {}

  use(from: string, spec: string) {
    if (!this.imports.has(from)) this.imports.set(from, new Set());
    this.imports.get(from)!.add(spec);
  }
  note(text: string) {
    this.todo.push(`${this.component?.name ?? "module"}: ${text.replace(/\s+/g, " ").slice(0, 150)}`);
  }
  text(node: ts.Node) {
    return node.getText(node.getSourceFile());
  }
  symbol(id: ts.Node): ts.Symbol | undefined {
    if (id.parent && ts.isShorthandPropertyAssignment(id.parent) && id.parent.name === id) return checker().getShorthandAssignmentValueSymbol(id.parent);
    return checker().getSymbolAtLocation(id);
  }
  binding(id: ts.Node) {
    const s = this.symbol(id);
    return s && this.bindings.get(s);
  }
  typeText(node: ts.Node) {
    return checker().typeToString(checker().getTypeAtLocation(node), undefined, ts.TypeFormatFlags.NoTruncation);
  }
  isReactive(node: ts.Node): boolean {
    if (ts.isIdentifier(node)) {
      if (ts.isPropertyAccessExpression(node.parent) && node.parent.name === node) return false;
      if (ts.isPropertyAssignment(node.parent) && node.parent.name === node) return false;
      const s = this.symbol(node);
      return Boolean(s && this.reactive.has(s));
    }
    return Boolean(ts.forEachChild(node, (c) => this.isReactive(c) || undefined));
  }
  reads(node: ts.Node, out = new Set<ts.Symbol>()) {
    if (ts.isIdentifier(node) && !(ts.isPropertyAccessExpression(node.parent) && node.parent.name === node)) {
      const s = this.symbol(node);
      if (s && this.reactive.has(s)) out.add(s);
    }
    ts.forEachChild(node, (c) => void this.reads(c, out));
    return out;
  }

  // ---------------------------------------------------------------- names and imports

  track(id: ts.Identifier) {
    const decl = this.symbol(id)?.declarations?.[0];
    if (!decl) return;
    if (ts.isImportSpecifier(decl)) {
      const from = (decl.parent.parent.parent.moduleSpecifier as ts.StringLiteral).text;
      const name = (decl.propertyName ?? decl.name).text;
      const as = decl.name.text;
      this.importOf(from, name, as, decl.isTypeOnly || decl.parent.parent.isTypeOnly || this.isTypeName(id));
    } else if (this.topLevel(decl)) this.own(id.text, this.isTypeName(id));
  }
  topLevel(decl: ts.Declaration) {
    const statement = ts.isVariableDeclaration(decl) ? decl.parent.parent : decl;
    return statement.parent === this.module.source;
  }
  isTypeName(id: ts.Identifier) {
    let s = this.symbol(id);
    if (s && s.flags & ts.SymbolFlags.Alias) s = checker().getAliasedSymbol(s);
    return Boolean(s && !(s.flags & ts.SymbolFlags.Value));
  }
  own(name: string, type: boolean) {
    if (this.moduleLets.has(name)) return void this.usedLets.add(name);
    const component = this.module.components.find((c) => c.name === name);
    if (component) {
      if (component !== this.component || this.target === "module") this.use(`./${this.fileOf(name)}.svelte`, "default:" + name);
    } else if (this.target === "component" && !this.keepsRest()) this.use(`./${this.module.name}`, (type ? "type " : "") + name);
  }
  /** The parts of a block start with its name: all blocks share one folder. */
  fileOf(name: string) {
    const main = pascal(this.module.name);
    return this.isBlock && !name.startsWith(main) ? main + name : name;
  }
  keepsRest() {
    return this.isBlock && this.module.components.length === 1;
  }
  importOf(from: string, name: string, as: string, type: boolean) {
    const spec = (type ? "type " : "") + (name === as ? name : `${name} as ${as}`);
    if (from === "react") return;
    if (from === "radix-ui") {
      if (name === "Slot") return;
      const real = BITS_NS[name] ?? name;
      return this.use("bits-ui", real === as ? as : `${real} as ${as}`);
    }
    if (from === "@liteds/icons-react") this.use("@liteds/icons-svelte", spec);
    else if (from.startsWith("./") && !this.isBlock) this.use(`../${from.slice(2)}`, spec);
    else if (from.startsWith("./")) this.use(`./${pascal(from.slice(2))}.svelte`, `default:${as}`);
    else {
      if (!from.startsWith("@/") && from !== "class-variance-authority") this.note(`imports ${name} from ${from}`);
      this.use(from, spec);
    }
  }
  printImports(): string {
    const lines: string[] = [];
    const order = (from: string) => (from.startsWith("@/") ? 1 : from.startsWith("..") ? 2 : from.startsWith("./") ? 3 : 0);
    for (const [from, specs] of [...this.imports].sort(([a], [b]) => order(a) - order(b) || a.localeCompare(b))) {
      const list = [...specs].filter((s) => !s.startsWith("type ") || !specs.has(s.slice(5)));
      const def = list.find((s) => s.startsWith("default:"));
      const named = list.filter((s) => !s.startsWith("default:")).sort((a, b) => a.replace("type ", "").localeCompare(b.replace("type ", "")));
      const allTypes = named.length > 0 && named.every((s) => s.startsWith("type "));
      if (def) lines.push(`import ${def.slice(8)} from "${from}";`);
      if (named.length) lines.push(`import ${allTypes ? "type " : ""}{ ${named.map((s) => (allTypes ? s.slice(5) : s)).join(", ")} } from "${from}";`);
    }
    return lines.join("\n");
  }

  // ---------------------------------------------------------------- expressions

  gen(node: ts.Node): string {
    return this.special(node) ?? this.children(node);
  }
  children(node: ts.Node): string {
    const src = node.getSourceFile().text;
    let out = "";
    let pos = node.getStart();
    ts.forEachChild(node, (child) => {
      const start = child.getStart();
      if (start < pos) return;
      out += src.slice(pos, start) + this.gen(child);
      pos = child.getEnd();
    });
    return out + src.slice(pos, node.getEnd());
  }
  identifier(id: ts.Identifier): string {
    const b = this.binding(id);
    const shorthand = ts.isShorthandPropertyAssignment(id.parent) && id.parent.name === id;
    const as = (text: string) => (shorthand && text !== id.text ? `${id.text}: ${text}` : text);
    if (!b) {
      this.track(id);
      return id.text;
    }
    switch (b.kind) {
      case "text":
        return as(b.text);
      case "setter":
        return as(`(next) => (${b.state} = next)`);
      case "callback":
        return as(isTest(id) ? b.local : b.setter);
      case "rest":
        return as(b.name);
      case "children":
        this.usesChildren = true;
        return as("children");
      case "ref":
        // Given to a hook: it asks for the element when it needs it.
        return as(/RefObject/.test(ts.isExpression(id) && !shorthand ? this.contextText(id) : "") ? `() => ${id.text}` : id.text);
      default:
        return id.text;
    }
  }
  /** A function that gives back React nodes becomes a snippet with the same parameters. */
  givesNode(node: ts.ArrowFunction | ts.FunctionExpression): boolean {
    const contextual = checker().getContextualType(node)?.getNonNullableType();
    const signature = contextual?.getCallSignatures()[0];
    if (signature) {
      const out = checker().typeToString(signature.getReturnType());
      if (isNodeType(out)) return true;
      if (out !== "any" && !/\bT\b|U\b/.test(out)) return false;
    }
    return ts.isBlock(node.body) ? returnsJsx(node.body) : hasJsx(node.body) && this.isNodeExpression(node.body);
  }
  special(node: ts.Node): string | null {
    if (ts.isShorthandPropertyAssignment(node)) return this.identifier(node.name);
    if (ts.isIdentifier(node)) return this.identifier(node);
    if (isJsx(node)) return this.lift(node as ts.Expression);
    if (ts.isTypeReferenceNode(node) || ts.isExpressionWithTypeArguments(node)) return this.typeReference(node as ts.TypeReferenceNode);
    if (ts.isPropertySignature(node) && node.type) return this.propertySignature(node);
    if (ts.isFunctionTypeNode(node) && isNodeType(this.text(node.type))) return this.snippetType(node);
    if (ts.isPropertyAccessExpression(node)) return this.propertyAccess(node);
    if (ts.isCallExpression(node)) return this.call(node);
    if (isFn(node) && this.givesNode(node)) return this.liftFunction(node);
    if (ts.isPropertyAssignment(node) && ts.isIdentifier(node.name)) return `${node.name.text}: ${this.gen(node.initializer)}`;
    if (ts.isObjectLiteralExpression(node) && /CSSProperties/.test(this.contextText(node))) return this.css(node);
    if (ts.isParameter(node) && node.type) return this.children(node);
    return null;
  }
  contextText(node: ts.Expression) {
    if (ts.isAsExpression(node.parent) && /CSSProperties/.test(this.text(node.parent.type))) return "CSSProperties";
    const type = checker().getContextualType(node);
    return type ? checker().typeToString(type) : "";
  }
  css(node: ts.ObjectLiteralExpression): string {
    this.use("@/lib/css", "css");
    const parts = node.properties.map((p) => {
      if (!ts.isPropertyAssignment(p)) return ts.isShorthandPropertyAssignment(p) && this.isNumber(p.name) && !UNITLESS.has(p.name.text) ? `${p.name.text}: \`\${${this.gen(p.name)}}px\`` : this.gen(p);
      return `${ts.isComputedPropertyName(p.name) ? this.gen(p.name) : this.text(p.name)}: ${this.cssValue(p)}`;
    });
    return `css({ ${parts.join(", ")} })`;
  }
  isNumber(node: ts.Expression) {
    const type = checker().getTypeAtLocation(unwrap(node));
    return Boolean(type.flags & ts.TypeFlags.NumberLike) || (type.isUnion() && type.types.some((t) => t.flags & ts.TypeFlags.NumberLike));
  }
  cssValue(p: ts.PropertyAssignment): string {
    const name = this.text(p.name).replace(/"/g, "");
    const value = unwrap(p.initializer);
    const text = this.gen(p.initializer);
    if (UNITLESS.has(name) || name.startsWith("--") || !this.isNumber(value) || (ts.isNumericLiteral(value) && value.text === "0")) return text;
    if (ts.isNumericLiteral(value)) return `"${value.text}px"`;
    const type = checker().getTypeAtLocation(value);
    if (type.isUnion() && type.types.some((t) => !(t.flags & ts.TypeFlags.NumberLike))) {
      if (ts.isConditionalExpression(value)) {
        const side = (e: ts.Expression) => (this.isNumber(e) ? `\`\${${this.gen(e)}}px\`` : this.gen(e));
        return `${this.gen(value.condition)} ? ${side(value.whenTrue)} : ${side(value.whenFalse)}`;
      }
      this.note(`px: ${name}: ${text}`);
      return text;
    }
    return `\`\${${text}}px\``;
  }
  propertyAccess(node: ts.PropertyAccessExpression): string | null {
    const name = node.name.text;
    if (ts.isIdentifier(node.expression)) {
      const b = this.binding(node.expression);
      if (name === "current" && b?.kind === "ref") return node.expression.text;
      if (name === "current" && !b && /RefObject|Ref</.test(this.typeText(node.expression))) return `${node.expression.text}()`;
      if (b?.kind === "rest" && name === "children") {
        this.usesChildren = true;
        return "children";
      }
      const decl = this.symbol(node.expression)?.declarations?.[0];
      if (decl && ts.isImportSpecifier(decl) && (decl.parent.parent.parent.moduleSpecifier as ts.StringLiteral).text === "radix-ui") {
        const ns = (decl.propertyName ?? decl.name).text;
        return `${this.gen(node.expression)}.${/Menu$/.test(ns) || ns === "Select" ? (BITS_PART[name] ?? name) : name}`;
      }
    }
    const object = this.typeText(node.expression);
    if (name === "nativeEvent" && /Event</.test(object)) return this.gen(node.expression);
    if (name === "target" && /^(React\.)?(ChangeEvent|InputEvent)</.test(object)) return `${this.gen(node.expression)}.currentTarget`;
    return null;
  }
  setterValue(state: string, arg: ts.Expression): string {
    const fn = unwrap(arg);
    if (ts.isArrowFunction(fn) && fn.parameters.length <= 1) {
      const param = fn.parameters[0];
      if (!ts.isBlock(fn.body) && (!param || ts.isIdentifier(param.name))) {
        if (param) this.bindings.set(checker().getSymbolAtLocation(param.name)!, { kind: "text", text: state });
        return this.gen(unwrap(fn.body));
      }
      return `(${this.gen(fn)})(${state})`;
    }
    return this.gen(arg);
  }
  call(node: ts.CallExpression): string | null {
    const callee = unwrap(node.expression);
    if (!ts.isIdentifier(callee)) return null;
    const b = this.binding(callee);
    if (b?.kind === "setter") {
      const text = `${b.state} = ${node.arguments.length ? this.setterValue(b.state, node.arguments[0]) : "undefined"}`;
      return ts.isExpressionStatement(node.parent) ? text : `(${text})`;
    }
    if (b?.kind === "callback") return `${b.setter}(${node.arguments.map((a) => this.gen(a)).join(", ")})`;
    if (b?.kind === "snippet") {
      this.note(`render call outside the markup: ${this.text(node)}`);
      return null;
    }
    return null;
  }

  // ---------------------------------------------------------------- types

  propertySignature(node: ts.PropertySignature): string | null {
    const name = this.text(node.name);
    const q = node.questionToken ? "?" : "";
    if (name === "className") return `class?: string;`;
    if (name === "asChild") {
      this.use("svelte", "type Snippet");
      return `child?: Snippet<[{ props: Record<string, unknown> }]>;`;
    }
    if (name === "children" && isNodeType(this.text(node.type!))) {
      this.use("svelte", "type Snippet");
      return `children${q}: Snippet;`;
    }
    if (name === "onClick") return `onclick${q}: ${this.gen(node.type!)};`;
    return null;
  }
  snippetType(node: ts.FunctionTypeNode) {
    this.use("svelte", "type Snippet");
    return `Snippet<[${node.parameters.map((p) => `${this.text(p.name)}${p.questionToken ? "?" : ""}: ${p.type ? this.gen(p.type) : "unknown"}`).join(", ")}]>`;
  }
  elementType(tag: string) {
    const el = (spec: string) => (this.use("svelte/elements", `type ${spec}`), spec);
    if (ELEMENTS[tag]) return el(ELEMENTS[tag]);
    if (["svg", "path", "g", "circle", "rect"].includes(tag)) return `${el("SVGAttributes")}<SVGSVGElement>`;
    return `${el("HTMLAttributes")}<${TAG_TYPES[tag] ?? "HTMLElement"}>`;
  }
  typeReference(node: ts.TypeReferenceNode | ts.ExpressionWithTypeArguments): string | null {
    const name = this.text(ts.isTypeReferenceNode(node) ? node.typeName : node.expression).replace(/^React\./, "");
    const args = node.typeArguments ?? [];
    if (name === "ReactNode" || name === "ReactElement") return this.use("@/lib/node", "type RenderNode"), "RenderNode";
    if (name === "CSSProperties") return "string";
    if (name === "ComponentType") {
      if (args[0] && /SVG|className/.test(this.text(args[0]))) return this.use("@/lib/node", "type IconComponent"), "IconComponent";
      return this.use("svelte", "type Component"), `Component${args[0] ? `<${this.gen(args[0])}>` : ""}`;
    }
    if (name === "RefObject") return `() => ${this.gen(args[0])}`;
    if (EVENT_TYPES.test(name)) {
      const dom = { ChangeEvent: "Event", FormEvent: "SubmitEvent", SyntheticEvent: "Event" }[name] ?? name;
      const target = args[0] && this.text(args[0]);
      return target && target !== "Element" ? `${dom} & { currentTarget: ${target} }` : dom;
    }
    if (name === "ComponentProps" || name === "ComponentPropsWithoutRef") {
      const arg = args[0];
      if (ts.isLiteralTypeNode(arg)) return this.elementType((arg.literal as ts.StringLiteral).text);
      if (ts.isTypeQueryNode(arg) && ts.isQualifiedName(arg.exprName)) {
        const left = arg.exprName.left as ts.Identifier;
        if (this.text(left) === "Slot") return this.elementType("div");
        this.track(left);
        const part = arg.exprName.right.text;
        return `${left.text}.${/^(Menu|Select)Primitive$/.test(left.text) ? (BITS_PART[part] ?? part) : part}Props`;
      }
      this.use("svelte", "type ComponentProps");
      return null;
    }
    if (name === "SVGProps") return this.elementType("svg");
    if ((name === "Omit" || name === "Pick") && args.length === 2 && /ComponentProps<"/.test(this.text(args[0])))
      return `${name}<${this.gen(args[0])}, ${this.text(args[1]).replace(/"(\w+)"/g, (_, n: string) => `"${this.htmlName(n)}"`)}>`;
    return null;
  }
  htmlName(name: string) {
    if (/^on[A-Z]/.test(name)) return EVENTS[name] ? `on${EVENTS[name]}` : name.toLowerCase();
    return HTML_ATTRS[name] ?? name;
  }

  // ---------------------------------------------------------------- snippets

  scope<T>(run: () => T): { out: T; before: string } {
    this.scopes.push({ snippets: [] });
    const out = run();
    return { out, before: this.scopes.pop()!.snippets.join("\n") };
  }
  name(base: string) {
    let name = base;
    for (let n = 2; this.names.has(name); n += 1) name = base + n;
    this.names.add(name);
    return name;
  }
  /** A readable name for a lifted snippet: the property or the prop it is for. */
  nameFor(node: ts.Node): string {
    for (let n: ts.Node | undefined = node.parent; n; n = n.parent) {
      if (ts.isPropertyAssignment(n) && ts.isIdentifier(n.name)) {
        const object = n.parent;
        const title = object.properties.find((p) => ts.isPropertyAssignment(p) && /^(id|value|name|title|label|key)$/.test(this.text(p.name)) && ts.isStringLiteral(p.initializer)) as ts.PropertyAssignment | undefined;
        const own = title && title !== n ? lowerFirst(pascal((title.initializer as ts.StringLiteral).text.toLowerCase().replace(/[^a-z\d]+/g, "-").split("-").slice(0, 2).join("-"))) : "";
        return own && /^[a-z]/.test(own) ? `${own}${pascal(n.name.text)}` : n.name.text;
      }
      if (ts.isJsxAttribute(n)) return lowerFirst(pascal(n.name.getText()));
      if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name)) return `${lowerFirst(n.name.text)}Part`;
      if (ts.isFunctionLike(n) && !isFn(n)) break;
    }
    return "part";
  }
  lift(node: ts.Expression): string {
    const name = this.name(this.nameFor(node));
    const { out, before } = this.scope(() => this.childExpression(node));
    this.scopes[this.scopes.length - 1].snippets.push(`{#snippet ${name}()}${pad(before + out)}{/snippet}`);
    if (this.target === "module") this.liftedInModule = true;
    return name;
  }
  params(fn: ts.ArrowFunction | ts.FunctionExpression) {
    return fn.parameters
      .map((p) => {
        const type = p.type ? this.gen(p.type) : this.printType(checker().getTypeAtLocation(p));
        return `${this.text(p.name)}${p.questionToken ? "?" : ""}${p.initializer ? "" : ""}: ${type}${p.initializer ? ` = ${this.gen(p.initializer)}` : ""}`;
      })
      .join(", ");
  }
  printType(type: ts.Type): string {
    const text = checker().typeToString(type, undefined, ts.TypeFormatFlags.NoTruncation).replace(/React\./g, "");
    for (const m of text.matchAll(/\b[A-Z]\w+/g)) {
      const s = checker().resolveName(m[0], this.module.source, ts.SymbolFlags.Type | ts.SymbolFlags.Alias, false);
      const decl = s?.declarations?.[0];
      if (!decl) continue;
      if (ts.isImportSpecifier(decl)) this.importOf((decl.parent.parent.parent.moduleSpecifier as ts.StringLiteral).text, (decl.propertyName ?? decl.name).text, decl.name.text, true);
      else if (this.topLevel(decl)) this.own(m[0], true);
    }
    if (/ReactNode/.test(text)) this.use("@/lib/node", "type RenderNode");
    return text.replace(/\bReactNode\b/g, "RenderNode");
  }
  liftFunction(fn: ts.ArrowFunction | ts.FunctionExpression, as?: string): string {
    const name = as ?? this.name(this.nameFor(fn));
    const params = this.params(fn);
    const { out, before } = this.scope(() => this.body(fn.body));
    this.scopes[this.scopes.length - 1].snippets.push(`{#snippet ${name}(${params})}${pad(before + out)}{/snippet}`);
    if (this.target === "module") this.liftedInModule = true;
    return name;
  }
  /** The body of a function that returns JSX, as markup. */
  body(body: ts.ConciseBody): string {
    if (!ts.isBlock(body)) return this.childExpression(body);
    return this.statements([...body.statements]);
  }
  statements(list: ts.Statement[]): string {
    let out = "";
    for (let i = 0; i < list.length; i += 1) {
      const s = list[i];
      if (ts.isReturnStatement(s)) return out + (s.expression ? this.childExpression(s.expression) : "");
      if (ts.isVariableStatement(s)) {
        for (const d of s.declarationList.declarations) {
          const init = d.initializer && unwrap(d.initializer);
          const symbol = checker().getSymbolAtLocation(d.name);
          if (init && symbol && hasJsx(init) && this.isNodeish(init)) {
            this.bindings.set(symbol, { kind: "snippet" });
            const own = this.scope(() => (isFn(init) ? this.body(init.body) : this.childExpression(init)));
            out += `{#snippet ${this.text(d.name)}(${isFn(init) ? this.params(init) : ""})}${pad(own.before + own.out)}{/snippet}\n`;
          } else if (init && !(s.declarationList.flags & ts.NodeFlags.Let)) out += `{@const ${this.text(d.name)}${d.type ? `: ${this.gen(d.type)}` : ""} = ${this.gen(d.initializer!)}}\n`;
          else this.note(`statement in a list: ${this.text(s)}`);
        }
      } else if (ts.isIfStatement(s) && returnsIn(s.thenStatement)) {
        const then = this.scope(() => this.statements(ts.isBlock(s.thenStatement) ? [...s.thenStatement.statements] : [s.thenStatement]));
        const rest = this.scope(() => this.statements([...(s.elseStatement ? [s.elseStatement] : []), ...list.slice(i + 1)]));
        const yes = then.before + then.out;
        const no = rest.before + rest.out;
        if (!yes.trim()) return `${out}{#if !(${this.gen(s.expression)})}${pad(no)}{/if}`;
        return `${out}{#if ${this.gen(s.expression)}}${pad(yes)}${no.trim() ? `{:else}${pad(no)}` : ""}{/if}`;
      } else if (ts.isBlock(s)) return out + this.statements([...s.statements]);
      else this.note(`statement in a list: ${this.text(s)}`);
    }
    return out;
  }
  isNodeish(init: ts.Expression): boolean {
    if (isFn(init)) return ts.isBlock(init.body) ? returnsJsx(init.body) : this.isNodeExpression(init.body);
    return this.isNodeExpression(init);
  }

  // ---------------------------------------------------------------- tags

  tag(node: ts.JsxTagNameExpression): { name: string; host: boolean; primitive?: string } {
    const text = this.text(node);
    if (/^[a-z]/.test(text) && !text.includes(".")) return { name: text, host: true };
    if (/^motion\./.test(text)) {
      this.note(`motion: ${text}`);
      return { name: text.slice(7), host: true };
    }
    if (ts.isIdentifier(node)) {
      const b = this.binding(node);
      if (b?.kind === "primitive") return { name: b.tag, host: true, primitive: b.tag };
    }
    return { name: this.gen(node), host: false };
  }
  propOf(attr: ts.JsxAttribute) {
    const type = checker().getContextualType(attr.parent as unknown as ts.Expression);
    const symbol = type?.getProperty(attr.name.getText());
    const decls = symbol?.declarations ?? [];
    const own = decls.some((d) => d.getSourceFile().fileName.startsWith(join(ROOT, "src")));
    return { type, symbol, decl: decls.find((d) => d.getSourceFile().fileName.startsWith(join(ROOT, "src"))) ?? decls[0], own, native: !own && decls.some((d) => /@types\/react/.test(d.getSourceFile().fileName)) };
  }
  eventName(attr: ts.JsxAttribute, tag: string, host: boolean): string {
    const name = attr.name.getText();
    if (name === "onChange") {
      const input = this.attrText(attr.parent, "type");
      return tag === "select" || (tag === "input" && input && /checkbox|radio|file/.test(input)) ? "onchange" : "oninput";
    }
    if (host && (name === "onFocus" || name === "onBlur") && !FOCUSABLE.has(tag)) return name === "onFocus" ? "onfocusin" : "onfocusout";
    return this.htmlName(name);
  }
  attrText(attrs: ts.JsxAttributes, name: string) {
    const found = attrs.properties.find((p): p is ts.JsxAttribute => ts.isJsxAttribute(p) && p.name.getText() === name);
    return found?.initializer ? this.text(found.initializer) : undefined;
  }
  value(attr: ts.JsxAttribute): ts.Expression | undefined {
    const init = attr.initializer;
    return init && ts.isJsxExpression(init) ? init.expression : (init as ts.Expression | undefined);
  }

  /** Attributes as `name={value}`, and the snippets its JSX props become. */
  attributes(attrs: ts.JsxAttributes, tag: { name: string; host: boolean; primitive?: string }, kidsAsChild: boolean) {
    const out: string[] = [];
    const inner: string[] = [];
    let rest = false;
    const used = new Set<ts.Node>();
    const list = attrs.properties;
    const find = (name: string) => list.find((p): p is ts.JsxAttribute => ts.isJsxAttribute(p) && p.name.getText() === name);
    for (const p of list) {
      if (!ts.isJsxAttribute(p)) continue;
      const name = p.name.getText();
      const handler = this.value(p) && unwrap(this.value(p)!);
      if (!handler) continue;
      if (tag.host && name === "onChange" && ["input", "textarea", "select"].includes(tag.name)) {
        const v = find("value");
        const checked = find("checked");
        const source = v ?? checked;
        const read = source && this.value(source);
        if (!read || this.eventName(p, tag.name, true) === "onchange" && !checked && tag.name !== "select") continue;
        if (!ts.isArrowFunction(handler) || ts.isBlock(handler.body) || !handler.parameters[0]) continue;
        const event = this.text(handler.parameters[0].name);
        const body = this.gen(handler.body);
        const prop = v ? "value" : "checked";
        const pattern = new RegExp(`\\b${event}\\.(currentTarget|target)\\.${prop}\\b`, "g");
        if (!pattern.test(body) || new RegExp(`\\b${event}\\b`).test(body.replace(pattern, ""))) continue;
        const target = this.gen(read);
        const set = body.replace(pattern, "next");
        used.add(p).add(source);
        if (set === `(${target} = next)`) out.push(prop === target ? `bind:${prop}` : `bind:${prop}={${target}}`);
        else out.push(`bind:${prop}={() => ${target}, ${set.match(/^(\w+)\(next\)$/)?.[1] ?? `(next) => ${set}`}}`);
      } else if (!tag.host && /^on\w+Change$/.test(name)) {
        const prop = lowerFirst(name.slice(2, -6));
        const v = find(prop);
        const read = v && this.value(v);
        if (!read || !ts.isIdentifier(unwrap(read))) continue;
        const { own } = this.propOf(p);
        if (!own && !BITS_BIND.has(prop)) continue;
        const state = this.gen(read);
        const b = ts.isIdentifier(handler) ? this.binding(handler) : undefined;
        if (b?.kind !== "setter" || b.state !== state) continue;
        // The component may look at whether there is a handler.
        if (own && this.testsCallback(p)) continue;
        used.add(p).add(v);
        out.push(prop === state ? `bind:${prop}` : `bind:${prop}={${state}}`);
      }
    }
    for (const p of list) {
      if (used.has(p)) continue;
      if (ts.isJsxSpreadAttribute(p)) {
        const e = unwrap(p.expression);
        const b = ts.isIdentifier(e) ? this.binding(e) : undefined;
        if (b?.kind === "rest") rest = true;
        out.push(`{...${this.gen(p.expression)}}`);
        continue;
      }
      const name = p.name.getText();
      if (name === "key") {
        if (!this.keyed.has(p) && !inList(p, this.component?.node) && p.initializer && !ts.isStringLiteral(p.initializer)) this.keyOf.set(attrs, this.gen(this.value(p)!));
        continue;
      }
      if (name === "suppressHydrationWarning" || name === "suppressContentEditableWarning") continue;
      const value = this.value(p);
      const { decl, own, native } = this.propOf(p);
      if (name === "asChild") {
        if (!kidsAsChild) this.note(`asChild: ${this.text(attrs)}`);
        continue;
      }
      if (name === "ref" && value) {
        const e = unwrap(value);
        const text = this.gen(value);
        if (ts.isIdentifier(e) && this.binding(e)?.kind === "ref") out.push(tag.host ? `bind:this={${text}}` : `bind:ref={${text}}`);
        else {
          out.push(`{@attach ${text}}`);
          this.note(`ref: ${text}`);
        }
        continue;
      }
      if (name === "style" && value) {
        const e = unwrap(value);
        if (tag.host && !tag.primitive && ts.isObjectLiteralExpression(e)) {
          for (const s of e.properties) {
            if (ts.isSpreadAssignment(s)) out.push(`style={${this.gen(s.expression)}}`);
            else if (ts.isPropertyAssignment(s) && !ts.isComputedPropertyName(s.name)) {
              const key = this.text(s.name).replace(/"/g, "");
              const v = this.cssValue(s);
              out.push(`style:${key.startsWith("--") ? key : kebab(key)}${/^"[^"{}]*"$/.test(v) ? `=${v}` : `={${v}}`}`);
            } else if (ts.isShorthandPropertyAssignment(s)) out.push(`style:${kebab(s.name.text)}={${this.isNumber(s.name) && !UNITLESS.has(s.name.text) ? `\`\${${this.gen(s.name)}}px\`` : this.gen(s.name)}}`);
            else this.note(`style: ${this.text(s)}`);
          }
        } else out.push(`style={${ts.isObjectLiteralExpression(e) ? this.css(e) : this.gen(value)}}`);
        continue;
      }
      if (name === "dangerouslySetInnerHTML" && value) {
        const object = unwrap(value) as ts.ObjectLiteralExpression;
        inner.push(`{@html ${this.gen((object.properties[0] as ts.PropertyAssignment).initializer)}}`);
        continue;
      }
      let key = name;
      if (/^on[A-Z]/.test(name)) {
        if (tag.host || native || name === "onClick") key = this.eventName(p, tag.name, tag.host);
      } else if (tag.host || native || name === "className") key = HTML_ATTRS[name] ?? name;
      if (!value) {
        out.push(key);
        continue;
      }
      const declared = decl && ts.isPropertySignature(decl) && decl.type ? decl.type.getText() : "";
      const e = unwrap(value);
      if (!tag.host && isJsx(e)) {
        const { out: body, before } = this.scope(() => this.childExpression(e));
        inner.push(`{#snippet ${key}()}${pad(before + body)}{/snippet}`);
        continue;
      }
      if (!tag.host && isFn(e) && this.givesNode(e)) {
        const { out: body, before } = this.scope(() => this.body(e.body));
        inner.push(`{#snippet ${key}(${e.parameters.map((x) => this.text(x.name)).join(", ")})}${pad(before + body)}{/snippet}`);
        continue;
      }
      void declared;
      void own;
      if (ts.isStringLiteral(value) && value.parent === p) {
        const text = this.text(value);
        out.push(/[{}]/.test(text) ? `${key}={${JSON.stringify(value.text)}}` : `${key}=${text}`);
        continue;
      }
      const text = this.gen(value);
      out.push(text === key ? `{${key}}` : `${key}={${text}}`);
    }
    return { out, inner, rest };
  }
  testsCallback(attr: ts.JsxAttribute): boolean {
    const element = attr.parent.parent;
    const name = attr.name.getText();
    let s = this.symbol(element.tagName);
    if (s && s.flags & ts.SymbolFlags.Alias) s = checker().getAliasedSymbol(s);
    const decl = s?.declarations?.[0];
    if (!decl || !ts.isFunctionDeclaration(decl)) return false;
    const param = decl.parameters[0]?.name;
    if (!param || !ts.isObjectBindingPattern(param)) return false;
    const local = param.elements.find((el) => (el.propertyName ?? el.name).getText() === name);
    return local ? !onlyCalled(checker().getSymbolAtLocation(local.name)!, decl.body!) : false;
  }

  // ---------------------------------------------------------------- elements

  keyed = new Set<ts.Node>();
  keyOf = new Map<ts.JsxAttributes, string>();
  /** A new `key` builds the element again: `{#key}`. */
  jsx(node: ts.Expression): string {
    const text = this.element(node);
    const n = unwrap(node);
    const key = ts.isJsxFragment(n) ? undefined : this.keyOf.get((ts.isJsxElement(n) ? n.openingElement : (n as ts.JsxSelfClosingElement)).attributes);
    return key ? `{#key ${key}}\n${text}\n{/key}` : text;
  }
  element(node: ts.Expression): string {
    node = unwrap(node);
    if (ts.isJsxFragment(node)) return this.jsxChildren(node.children, true);
    const opening = ts.isJsxElement(node) ? node.openingElement : (node as ts.JsxSelfClosingElement);
    const kids = ts.isJsxElement(node) ? node.children : undefined;
    const text = this.text(opening.tagName);
    if (text === "Fragment") return this.jsxChildren(kids!, true);
    if (/\.Provider$/.test(text) && ts.isPropertyAccessExpression(opening.tagName) && this.contexts.has(this.text(opening.tagName.expression))) {
      const context = this.gen(opening.tagName.expression);
      this.providers.push(`${context}.set(${thunk(this.gen(this.value(opening.attributes.properties[0] as ts.JsxAttribute)!))});`);
      return this.jsxChildren(kids!, true);
    }
    const tag = this.tag(opening.tagName);
    const asChild = opening.attributes.properties.find((p): p is ts.JsxAttribute => ts.isJsxAttribute(p) && p.name.getText() === "asChild");
    const child = asChild && !asChild.initializer && kids?.find((k) => ts.isJsxElement(k) || ts.isJsxSelfClosingElement(k));
    const { out, inner, rest } = this.attributes(opening.attributes, tag, Boolean(child));
    const className = this.attrText(opening.attributes, "className") ?? "";
    const loose = !tag.host || BLOCK_PARENTS.has(tag.name) || /\b(inline-)?(flex|grid|contents)\b/.test(className);
    let inside = "";
    if (child) {
      inside = `{#snippet child({ props })}${pad(this.merged(child as unknown as ts.Expression))}{/snippet}`;
    } else if (kids) inside = this.jsxChildren(kids, loose);
    else if (rest && tag.host && !VOID_TAGS.has(tag.name) && tag.name !== "textarea") {
      this.usesChildren = true;
      inside = "{@render children?.()}";
    }
    if (inner.length) inside = inner.join("\n") + (inside.trim() ? "\n" + inside : "");
    if (tag.primitive) return this.primitive(opening.attributes, tag.primitive, inside);
    if (rest && tag.host && !this.refOff && !out.some((a) => a.startsWith("bind:this"))) {
      this.usesRef = true;
      this.refTag = tag.name;
      out.unshift("bind:this={ref}");
    }
    if (rest && !tag.host && !this.refOff && !/\.(Root|Provider|Portal|Sub)$/.test(tag.name) && !out.some((a) => a.startsWith("bind:ref"))) {
      this.usesRef = true;
      out.unshift("bind:ref");
    }
    const open = `<${tag.name}${out.length ? ` ${out.join("\n")}` : ""}`;
    const comments = this.comments(opening);
    if (VOID_TAGS.has(tag.name) && tag.host) return `${comments}${open} />`;
    if (!inside && (!tag.host || opening.getSourceFile().text.slice(opening.getEnd() - 2, opening.getEnd()) === "/>")) return tag.host ? `${comments}${open}></${tag.name}>` : `${comments}${open} />`;
    return `${comments}${open}>${loose ? pad(inside) : inside}</${tag.name}>`;
  }
  providers: string[] = [];
  /** The element inside an `asChild` part: it gets the part's props, and its own class, style and handlers go with them. */
  merged(node: ts.Expression): string {
    const opening = ts.isJsxElement(node) ? node.openingElement : (node as ts.JsxSelfClosingElement);
    const names = opening.attributes.properties.map((p) => (ts.isJsxAttribute(p) ? p.name.getText() : "..."));
    const text = this.jsx(node);
    const at = text.indexOf(`<${this.tag(opening.tagName).name}`) + this.tag(opening.tagName).name.length + 1;
    if (names.some((n) => /^(on[A-Z]\w*|style)$/.test(n))) this.note(`asChild merges ${names.filter((n) => /^(on[A-Z]\w*|className|style)$/.test(n)).join(", ")}: ${this.text(opening).slice(0, 80)}`);
    return `${text.slice(0, at)} {...props}${text.slice(at)}`;
  }
  primitive(attrs: ts.JsxAttributes, tag: string, inside: string): string {
    const parts = attrs.properties.map((p) => {
      if (ts.isJsxSpreadAttribute(p)) return `...${this.gen(p.expression)}`;
      const name = p.name.getText();
      const key = /^on[A-Z]/.test(name) ? this.htmlName(name) : (HTML_ATTRS[name] ?? name);
      const value = this.value(p);
      return `${/^\w+$/.test(key) ? key : `"${key}"`}: ${value ? this.gen(value) : "true"}`;
    });
    this.derived.push(`const attrs = $derived({ ${parts.join(", ")} });`);
    this.usesRef = true;
    this.refTag = tag;
    return `{#if child}\n{@render child({ props: attrs })}\n{:else}\n<${tag} bind:this={ref} {...attrs}>${inside || (this.usesChildren = true, "{@render children?.()}")}</${tag}>\n{/if}`;
  }
  derived: string[] = [];
  restName = "rest";
  refTag = "";
  moduleLets = new Map<string, string>();
  usedLets = new Set<string>();
  comments(opening: ts.JsxOpeningLikeElement) {
    const src = this.module.source.text;
    const found: string[] = [];
    for (const p of opening.attributes.properties)
      for (const r of ts.getLeadingCommentRanges(src, p.getFullStart()) ?? []) found.push(src.slice(r.pos, r.end).replace(/^\/\/\s?|^\/\*+\s?|\s?\*+\/$/g, ""));
    return found.length ? `<!-- ${found.join(" ").replace(/\s+/g, " ")} -->\n` : "";
  }
  jsxText(node: ts.JsxText): string {
    const lines = node.text.split("\n");
    if (lines.length === 1) return node.text;
    return lines
      .map((line, i) => (i === 0 ? line.trimEnd() : i === lines.length - 1 ? line.trimStart() : line.trim()))
      .filter((line) => line)
      .join(" ");
  }
  jsxChildren(children: ts.NodeArray<ts.JsxChild>, loose: boolean): string {
    const parts = children
      .map((child) => {
        if (ts.isJsxText(child)) return this.jsxText(child);
        if (ts.isJsxExpression(child)) {
          if (!child.expression) {
            const comment = this.text(child).match(/\/\*([\s\S]*?)\*\//)?.[1].trim();
            return comment ? `<!-- ${comment.replace(/\s+/g, " ")} -->` : "";
          }
          return this.childExpression(child.expression);
        }
        return this.jsx(child as unknown as ts.Expression);
      })
      .filter(Boolean);
    return parts.reduce((before, next) => {
      const tags = />\s*$|\}\s*$/.test(before) && /^\s*[<{]/.test(next);
      const block = BLOCK_CHILD.test(next) || /<\/(div|p|ul|ol|li|table|section|h[1-6]|form|dl)>\s*$/.test(before);
      return before + (before && tags && (loose || block) ? "\n" : "") + next;
    }, "");
  }

  isNodeExpression(node: ts.Expression): boolean {
    const n = unwrap(node);
    if (isJsx(n)) return true;
    if (ts.isIdentifier(n)) {
      const b = this.binding(n);
      if (b?.kind === "children" || b?.kind === "snippet") return true;
    }
    if (ts.isBinaryExpression(n)) return this.isNodeExpression(n.right) || (n.operatorToken.kind !== K.AmpersandAmpersandToken && this.isNodeExpression(n.left));
    if (ts.isConditionalExpression(n)) return this.isNodeExpression(n.whenTrue) || this.isNodeExpression(n.whenFalse);
    if (ts.isCallExpression(n) && ts.isIdentifier(n.expression)) return this.binding(n.expression)?.kind === "snippet";
    if (ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression) && ["map", "flatMap", "from"].includes(n.expression.name.text)) return hasJsx(n);
    const text = this.typeText(n);
    return isNodeType(text);
  }
  branch(node: ts.Expression): string {
    const { out, before } = this.scope(() => this.childExpression(node));
    return pad((before ? before + "\n" : "") + out);
  }

  /** Something between the tags: an element, a list, a condition, a snippet or text. */
  childExpression(node: ts.Expression): string {
    const n = unwrap(node);
    if (isJsx(n)) return this.jsx(n);
    if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) return /^\s|\s$|[{}<>&]/.test(n.text) ? `{${JSON.stringify(n.text)}}` : n.text;
    if (isNull(n)) return "";
    if (isFn(n)) {
      const { out, before } = this.scope(() => this.body(n.body));
      return `{#snippet children(${n.parameters.map((p) => this.text(p.name)).join(", ")})}${pad(before + out)}{/snippet}`;
    }
    if (ts.isIdentifier(n)) {
      const b = this.binding(n);
      if (b?.kind === "children") {
        this.usesChildren = true;
        return "{@render children?.()}";
      }
      if (b?.kind === "snippet") return `{@render ${n.text}()}`;
    }
    if (ts.isPropertyAccessExpression(n) && n.name.text === "children" && ts.isIdentifier(n.expression) && this.binding(n.expression)?.kind === "rest") {
      this.usesChildren = true;
      return "{@render children?.()}";
    }
    if (ts.isBinaryExpression(n) && n.operatorToken.kind === K.AmpersandAmpersandToken) return `{#if ${this.gen(unwrap(n.left))}}${this.branch(n.right)}{/if}`;
    if (ts.isBinaryExpression(n) && [K.QuestionQuestionToken, K.BarBarToken].includes(n.operatorToken.kind) && (hasJsx(n) || this.binding(unwrap(n.left))?.kind === "children"))
      return `{#if ${this.gen(unwrap(n.left))}}${this.branch(n.left)}{:else}${this.branch(n.right)}{/if}`;
    if (ts.isConditionalExpression(n) && this.isNodeExpression(n)) {
      let out = "";
      let c: ts.Expression = n;
      let first = true;
      while (ts.isConditionalExpression(c)) {
        const no = unwrap(c.whenFalse);
        if (first && isNull(c.whenTrue)) return `{#if !(${this.gen(c.condition)})}${this.branch(no)}{/if}`;
        out += `{${first ? "#" : ":else "}if ${this.gen(c.condition)}}${this.branch(c.whenTrue)}`;
        first = false;
        c = no;
      }
      if (!isNull(c)) {
        if (ts.isBinaryExpression(c) && c.operatorToken.kind === K.AmpersandAmpersandToken) out += `{:else if ${this.gen(unwrap(c.left))}}${this.branch(c.right)}`;
        else out += `{:else}${this.branch(c)}`;
      }
      return `${out}{/if}`;
    }
    if (ts.isCallExpression(n)) {
      const callee = n.expression;
      if (ts.isPropertyAccessExpression(callee) && ["map", "flatMap"].includes(callee.name.text) && n.arguments.length === 1) {
        const loop = this.loop(this.gen(callee.expression), n.arguments[0]);
        if (loop !== null) return loop;
      }
      if (this.text(callee) === "Array.from" && n.arguments[1]) {
        const loop = this.loop(this.gen(n.arguments[0]), n.arguments[1]);
        if (loop !== null) return loop;
      }
      const isSnippet = (ts.isIdentifier(callee) && ["snippet", "children"].includes(this.binding(callee)?.kind ?? "")) || isNodeType(this.typeText(n));
      if (isSnippet) {
        const optional = /children$/.test(this.text(callee)) || n.questionDotToken;
        return `{@render ${this.gen(callee)}${optional ? "?." : ""}(${n.arguments.map((a) => this.gen(a)).join(", ")})}`;
      }
    }
    if (this.isNodeExpression(n)) {
      this.use("@/lib/Render.svelte", "default:Render");
      return `<Render node={${this.gen(n)}} />`;
    }
    return `{${this.gen(n)}}`;
  }
  loop(list: string, callback: ts.Expression): string | null {
    const fn = unwrap(callback);
    if (!isFn(fn)) return null;
    const [item, index] = fn.parameters.map((p) => this.text(p.name));
    let key = "";
    const findKey = (node: ts.Node): boolean => {
      if (ts.isJsxAttribute(node) && node.name.getText() === "key") {
        const v = this.value(node);
        if (!key && v) key = this.gen(v);
        this.keyed.add(node);
        return true;
      }
      if (ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node)) {
        const opening = ts.isJsxElement(node) ? node.openingElement : node;
        for (const p of opening.attributes.properties) findKey(p);
        return true;
      }
      if (ts.isFunctionLike(node)) return true;
      ts.forEachChild(node, findKey);
      return false;
    };
    findKey(fn.body);
    const declared = new Set<string>();
    if (ts.isBlock(fn.body)) for (const s of fn.body.statements) if (ts.isVariableStatement(s)) for (const d of s.declarationList.declarations) declared.add(this.text(d.name));
    if ([...declared].some((d) => new RegExp(`\\b${d}\\b`).test(key))) {
      // The key uses a constant of the body: put its value in place.
      for (const s of (fn.body as ts.Block).statements)
        if (ts.isVariableStatement(s)) for (const d of s.declarationList.declarations) if (d.initializer) key = key.replace(new RegExp(`\\b${this.text(d.name)}\\b`, "g"), this.gen(d.initializer));
    }
    const { out, before } = this.scope(() => this.body(fn.body));
    const each = item === undefined || (/^_/.test(item) && index) ? `${list}${index ? `, ${index}` : ""}` : `${list} as ${item}${index ? `, ${index}` : ""}`;
    return `{#each ${each}${key && key !== index ? ` (${key})` : ""}}${pad(before + out)}{/each}`;
  }

  // ---------------------------------------------------------------- component body

  entries: Entry[] = [];
  /** A variable named `state` would make `$state` a store. */
  safe(name: ts.Node, text: string) {
    if (!["state", "derived", "effect", "props"].includes(text)) return text;
    const to = this.names.has("now") ? "current" : "now";
    this.bindings.set(checker().getSymbolAtLocation(name)!, { kind: "text", text: to });
    return to;
  }
  mark(name: ts.BindingName) {
    if (ts.isIdentifier(name)) this.reactive.add(checker().getSymbolAtLocation(name)!);
    else for (const el of name.elements) if (ts.isBindingElement(el)) this.mark(el.name);
  }
  comment(node: ts.Node) {
    const src = this.module.source.text;
    const ranges = ts.getLeadingCommentRanges(src, node.getFullStart()) ?? [];
    return ranges.map((r) => src.slice(r.pos, r.end) + "\n").join("");
  }
  isPlain(type: ts.Type): boolean {
    const plain = ts.TypeFlags.StringLike | ts.TypeFlags.NumberLike | ts.TypeFlags.BooleanLike | ts.TypeFlags.Null | ts.TypeFlags.Undefined;
    return type.isUnion() ? type.types.every((t) => this.isPlain(t)) : Boolean(type.flags & plain);
  }
  statement(s: ts.Statement): void {
    const lead = this.comment(s);
    if (ts.isVariableStatement(s)) {
      for (const d of s.declarationList.declarations) this.declaration(d, lead, Boolean(s.declarationList.flags & ts.NodeFlags.Let));
      return;
    }
    if (ts.isExpressionStatement(s) && ts.isCallExpression(s.expression) && ts.isIdentifier(s.expression.expression)) {
      const call = s.expression;
      const name = this.text(call.expression);
      if (HOOKS.has(name)) return void this.entries.push({ names: [], text: lead + this.effect(call) });
      if (/^use[A-Z]/.test(name)) return void this.entries.push({ names: [], text: `${lead}${this.gen(s)}` });
    }
    if (ts.isFunctionDeclaration(s)) {
      if (this.isReactive(s)) this.reactive.add(this.symbol(s.name!)!);
      return void this.entries.push({ names: [s.name!.text], text: lead + this.gen(s) });
    }
    // A statement that works on constants made before it: they are computed together.
    const touched = new Set<string>();
    const visit = (n: ts.Node) => {
      const target = ts.isBinaryExpression(n) && n.operatorToken.kind >= K.FirstAssignment && n.operatorToken.kind <= K.LastAssignment ? n.left : ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression) && /^(push|unshift|set|add|delete|splice|sort)$/.test(n.expression.name.text) ? n.expression.expression : undefined;
      if (target) {
        let t: ts.Expression = target;
        while (ts.isPropertyAccessExpression(t) || ts.isElementAccessExpression(t)) t = t.expression;
        if (ts.isIdentifier(t)) touched.add(t.text);
      }
      ts.forEachChild(n, visit);
    };
    visit(s);
    const mine = this.entries.filter((e) => e.decl && e.names.some((n) => touched.has(n)));
    if (mine.length === 0) {
      this.note(`statement: ${this.text(s)}`);
      this.entries.push({ names: [], text: `${lead}// PORT: ran on every render in React\n${this.gen(s)}` });
      return;
    }
    const names = mine.flatMap((e) => e.names);
    const body = mine.map((e) => e.decl!).join("\n") + "\n" + lead + this.gen(s);
    this.entries = this.entries.filter((e) => !mine.includes(e));
    this.entries.push(this.computed(names, body));
  }
  computed(names: string[], body: string): Entry {
    const out = names.length === 1 ? names[0] : `{ ${names.join(", ")} }`;
    return { names, decl: body, text: `const ${out} = $derived.by(() => {\n${body}\nreturn ${out};\n});` };
  }
  effect(call: ts.CallExpression): string {
    const fn = unwrap(call.arguments[0]);
    const deps = call.arguments[1];
    const body = this.gen(fn);
    if (deps && ts.isArrayLiteralExpression(unwrap(deps))) {
      const list = (unwrap(deps) as ts.ArrayLiteralExpression).elements;
      const wanted = new Set<ts.Symbol>();
      for (const d of list) this.reads(d, wanted);
      const read = this.reads(fn);
      if (wanted.size === 0) {
        this.use("svelte", "onMount");
        return `onMount(${body});`;
      }
      const same = [...read].every((s) => wanted.has(s)) && [...wanted].every((s) => read.has(s));
      if (!same) {
        this.use("svelte", "untrack");
        const names = list.filter((d) => this.isReactive(d)).map((d) => this.gen(d));
        return `$effect(() => {\nvoid [${names.join(", ")}];\nreturn untrack(${body});\n});`;
      }
    }
    return `$effect(${body});`;
  }
  declaration(d: ts.VariableDeclaration, lead: string, isLet: boolean): void {
    const init = d.initializer && unwrap(d.initializer);
    const name = ts.isIdentifier(d.name) ? this.safe(d.name, this.text(d.name)) : this.text(d.name);
    const add = (text: string, names = [name], decl?: string) => this.entries.push({ names, text: lead + text, decl });
    const type = d.type ? `: ${this.gen(d.type)}` : "";
    if (ts.isIdentifier(d.name)) this.names.add(name);
    if (init && ts.isCallExpression(init) && ts.isIdentifier(init.expression)) {
      const hook = init.expression.text;
      const arg = init.arguments[0];
      if (hook === "useState" && ts.isArrayBindingPattern(d.name)) {
        const [state, setter] = d.name.elements.map((e) => (ts.isBindingElement(e) ? e.name : undefined));
        const generic = init.typeArguments?.[0];
        const stateName = state ? this.safe(state, this.text(state)) : "now";
        const stateType = state ? checker().getTypeAtLocation(state) : checker().getTypeAtLocation(init);
        const raw = this.isPlain(stateType) ? "$state" : "$state.raw";
        let value = "";
        if (arg) {
          const lazy = unwrap(arg);
          if (isFn(lazy)) value = ts.isBlock(lazy.body) ? `(${this.gen(lazy)})()` : this.gen(lazy.body);
          else value = this.gen(arg);
          if (this.isReactive(arg)) {
            this.use("svelte", "untrack");
            value = `untrack(${thunk(value)})`;
          }
        }
        if (state) {
          this.mark(state);
          this.names.add(stateName);
          this.states.set(stateName, checker().getSymbolAtLocation(state)!);
        }
        if (setter) this.bindings.set(checker().getSymbolAtLocation(setter)!, { kind: "setter", state: stateName });
        return void add(`let ${stateName} = ${raw}${generic ? `<${this.gen(generic)}>` : ""}(${value});`, [stateName]);
      }
      if (hook === "useRef") {
        const symbol = checker().getSymbolAtLocation(d.name)!;
        this.bindings.set(symbol, { kind: "ref" });
        const generic = init.typeArguments?.[0];
        const text = generic ? this.gen(generic) : "";
        if (/Element/.test(text) && !/Map|\[/.test(text)) return void add(`let ${name} = $state<${/\| null/.test(text) ? text : `${text} | null`}>(null);`);
        if (this.isReactive(init)) this.note(`ref from a reactive value: ${this.text(d)}`);
        const value = arg ? this.gen(arg) : "undefined";
        return void add(`let ${name}${text ? `: ${text}${isNull(arg ?? init) && value === "undefined" && !/undefined/.test(text) ? " | undefined" : ""}` : ""}${value === "undefined" ? "" : ` = ${value}`};`);
      }
      if (hook === "useId") {
        const first = !this.entries.some((e) => /\$props\.id/.test(e.text));
        if (!first) this.note("two ids");
        return void add(first ? `const ${name} = $props.id();` : `const ${name} = \`\${${this.entries.find((e) => /\$props\.id/.test(e.text))!.names[0]}}-2\`;`);
      }
      if (hook === "useCallback") {
        if (this.isReactive(arg)) this.mark(d.name);
        return void add(`const ${name}${type} = ${this.gen(arg)};`);
      }
      if (hook === "useMemo") {
        const fn = unwrap(arg) as ts.ArrowFunction;
        this.mark(d.name);
        return void add(ts.isBlock(fn.body) ? `const ${name}${type} = $derived.by(${this.gen(fn)});` : `const ${name}${type} = $derived(${this.gen(fn.body)});`);
      }
      if (hook === "useContext") {
        this.mark(d.name);
        const context = this.gen(arg);
        const getter = this.name(lowerFirst(context.replace(/Context$/, "")) + "Of");
        return void add(`const ${getter} = ${context}.get();\nconst ${name} = $derived(${getter}());`);
      }
      if (hook === "useControlled" && ts.isArrayBindingPattern(d.name)) {
        const [state, setter] = d.name.elements.map((e) => (ts.isBindingElement(e) ? this.text(e.name) : ""));
        const prop = this.component!.params.find((p) => ts.isIdentifier(unwrap(arg)) && this.symbol(unwrap(arg)) === p.symbol);
        const change = init.arguments[2];
        this.mark(d.name);
        if (!prop) this.note(`useControlled: ${this.text(d)}`);
        else {
          this.controlled.set(prop.prop, { local: state, fallback: this.gen(init.arguments[1]) });
          // Other uses of the prop itself.
          if (state !== prop.local) this.bindings.set(prop.symbol, { kind: "text", text: state });
        }
        const generic = checker().getTypeAtLocation((d.name.elements[0] as ts.BindingElement).name);
        const call = !change ? "" : ts.isIdentifier(unwrap(change)) ? `${this.gen(change)}?.(next);` : `(${this.gen(change)})(next);`;
        if (setter) add(`const ${setter} = (next: ${this.printType(generic)}) => {\n${state} = next;\n${call}\n};`, [setter]);
        return;
      }
      if (hook === "useInView" || hook === "useCaret" || hook === "useActiveOption") {
        this.mark(d.name);
        const args = init.arguments.map((a) => (ts.isIdentifier(a) && this.binding(a)?.kind === "ref" ? this.gen(a) : this.isReactive(a) && !isFn(unwrap(a)) ? thunk(this.gen(a)) : this.gen(a)));
        this.note(`hook: ${this.text(d)}`);
        this.track(init.expression);
        return void add(`const ${name} = ${hook}(${args.join(", ")});`);
      }
      if (/^use[A-Z]/.test(hook)) {
        this.note(`hook: ${this.text(d)}`);
        this.mark(d.name);
        return void add(`const ${name}${type} = ${this.gen(init)};`);
      }
    }
    // `const Comp = asChild ? Slot.Root : "button"`
    if (init && ts.isConditionalExpression(init) && /Slot\.Root/.test(this.text(init.whenTrue)) && ts.isStringLiteral(init.whenFalse)) {
      this.bindings.set(checker().getSymbolAtLocation(d.name)!, { kind: "primitive", tag: init.whenFalse.text });
      return;
    }
    if (init && hasJsx(init) && ts.isIdentifier(d.name) && this.isNodeish(init)) {
      const symbol = checker().getSymbolAtLocation(d.name)!;
      this.bindings.set(symbol, { kind: "snippet" });
      if (this.isReactive(init)) this.reactive.add(symbol);
      if (isFn(init)) this.liftFunction(init, name);
      else {
        const { out, before } = this.scope(() => this.childExpression(init));
        this.scopes[this.scopes.length - 1].snippets.push(`{#snippet ${name}()}${pad(before + out)}{/snippet}`);
      }
      return;
    }
    const value = d.initializer ? this.gen(d.initializer) : "";
    if (init && isFn(init)) {
      if (this.isReactive(init)) this.mark(d.name);
      return void add(`const ${name}${type} = ${value};`);
    }
    if (isLet || (init && ts.isArrayLiteralExpression(init) && init.elements.length === 0) || (init && ts.isNewExpression(init) && !init.arguments?.length)) {
      this.mark(d.name);
      return void add(`${isLet ? "let" : "const"} ${name}${type}${value ? ` = ${value}` : ""};`, [name], `${lead}${isLet ? "let" : "const"} ${name}${type}${value ? ` = ${value}` : ""};`);
    }
    if (init && this.isReactive(init)) {
      this.mark(d.name);
      const names = ts.isIdentifier(d.name) ? [name] : d.name.elements.flatMap((e) => (ts.isBindingElement(e) ? [this.text(e.name)] : []));
      return void add(`const ${name}${type} = $derived(${value});`, names, `${lead}const ${name}${type} = ${value};`);
    }
    add(`const ${name}${type} = ${value};`, [name], `${lead}const ${name}${type} = ${value};`);
  }
  controlled = new Map<string, { local: string; fallback: string }>();

  /** `setX(1); use(x)`: React still sees the old value, Svelte the new one. */
  staleReads(component: ComponentInfo) {
    const dependsOn = (s: ts.Symbol, state: string, seen = new Set<ts.Symbol>()): boolean => {
      if (seen.has(s)) return false;
      seen.add(s);
      if (this.states.get(state) === s) return true;
      const decl = s.declarations?.[0];
      if (!decl || !ts.isVariableDeclaration(decl) || !decl.initializer || !this.reactive.has(s)) return false;
      return [...this.reads(decl.initializer)].some((r) => dependsOn(r, state, seen));
    };
    const visit = (fn: ts.Node) => {
      if (ts.isFunctionLike(fn) && fn !== component.node && "body" in fn && fn.body && !hasJsx(fn.body as ts.Node)) {
        const sets: { state: string; end: number }[] = [];
        const look = (n: ts.Node) => {
          if (ts.isCallExpression(n) && ts.isIdentifier(n.expression)) {
            const b = this.binding(n.expression);
            if (b?.kind === "setter") sets.push({ state: b.state, end: n.getEnd() });
            const setter = [...this.controlled.values()].find((c) => this.text(n.expression).toLowerCase() === `set${c.local}`.toLowerCase());
            if (setter) sets.push({ state: setter.local, end: n.getEnd() });
          }
          if (ts.isIdentifier(n)) {
            const s = this.symbol(n);
            for (const set of sets) if (s && n.getStart() > set.end && this.reactive.has(s) && dependsOn(s, set.state)) this.note(`STALE ${n.text} after set ${set.state}: ${this.text(fn).slice(0, 110)}`);
          }
          ts.forEachChild(n, look);
        };
        look(fn.body as ts.Node);
      }
      ts.forEachChild(fn, visit);
    };
    visit(component.node.body!);
  }

  print(component: ComponentInfo, moduleText: string, moduleSnippets: string): string {
    this.component = component;
    this.imports = new Map();
    this.names = new Set();
    this.states = new Map();
    this.entries = [];
    this.derived = [];
    this.usedLets = new Set();
    this.providers = [];
    this.controlled = new Map();
    this.target = "component";
    this.usesChildren = this.usesRef = false;
    this.refTag = "";
    this.scopes = [{ snippets: [] }];
    this.refOff = component.params.some((p) => p.prop === "ref");
    const renames = new Map<string, string>();
    for (const p of component.params) {
      this.reactive.add(p.symbol);
      this.names.add(p.local);
      if (p.symbol) this.safe(p.symbol.valueDeclaration && ts.isBindingElement(p.symbol.valueDeclaration) ? p.symbol.valueDeclaration.name : component.node, p.local);
      const decls = component.propsType?.getProperty(p.prop)?.declarations ?? [];
      const own = decls.some((d) => d.getSourceFile().fileName.startsWith(join(ROOT, "src")));
      if (p.prop === "children") this.bindings.set(p.symbol, { kind: "children" });
      else if (p.prop === "asChild") {
        this.bindings.set(p.symbol, { kind: "text", text: "child" });
        renames.set(p.prop, "child");
      } else if (p.prop === "className") renames.set(p.prop, "class");
      else if (!own || p.prop === "onClick") {
        const html = this.htmlName(p.prop);
        if (html !== p.prop) {
          renames.set(p.prop, html);
          if (p.local === p.prop && !["for", "class"].includes(html)) this.bindings.set(p.symbol, { kind: "text", text: html });
        }
      }
    }
    const spread = component.rest ?? component.whole;
    if (spread) {
      this.restName = component.params.some((p) => p.local === "rest") || /\bconst (rest\b|\[.*\brest\b)/.test(component.node.getText()) ? "others" : "rest";
      this.bindings.set(spread, { kind: "rest", name: this.restName });
      this.reactive.add(spread);
    }
    // A prop with its own `onXChange`: `bind:x` works, and the callback is still called.
    const setters: string[] = [];
    for (const p of component.params) {
      const change = p.prop.match(/^on(\w+)Change$/);
      const value = change && component.params.find((x) => x.prop === lowerFirst(change[1]));
      if (!change || !value || /useControlled/.test(component.node.getText())) continue;
      if (value.prop === "open" && /DialogPrimitive|PopoverPrimitive/.test(component.node.getText())) continue;
      const setter = `set${change[1]}`;
      this.bindings.set(p.symbol, { kind: "callback", setter, local: p.local });
      this.controlled.set(value.prop, { local: value.local, fallback: value.initializer ? this.gen(value.initializer) : "" });
      const type = this.printType(checker().getTypeOfSymbolAtLocation(value.symbol, component.node));
      setters.push(`const ${setter} = (next: ${type}) => {\n${value.local} = next;\n${p.local}?.(next);\n};`);
      if (!onlyCalled(p.symbol, component.node.body!)) this.note(`callback is tested or passed on: ${p.prop}`);
    }

    const body = [...component.body];
    const at = body.findIndex((s) => (ts.isIfStatement(s) && returnsIn(s)) || ts.isReturnStatement(s));
    for (const s of body.slice(0, at < 0 ? body.length : at)) this.statement(s);
    const tail = body.slice(at < 0 ? body.length : at);
    // Between an early return and the end: constants stay in the script.
    const markup: ts.Statement[] = [];
    for (const s of tail) {
      if ((ts.isIfStatement(s) && returnsIn(s)) || ts.isReturnStatement(s)) markup.push(s);
      else this.statement(s);
    }
    const template = this.statements(markup);
    const snippets = this.scopes[0].snippets.join("\n\n");
    this.staleReads(component);

    const fields: string[] = [];
    for (const p of component.params) {
      if (p.prop === "children" || p.prop === "ref") continue;
      const key = renames.get(p.prop) ?? p.prop;
      const controlled = this.controlled.get(p.prop);
      let local = controlled?.local ?? p.local;
      const b = this.bindings.get(p.symbol);
      if (b?.kind === "text" && !controlled) local = b.text;
      const quoted = /^[\w$]+$/.test(key) ? key : `"${key}"`;
      const name = key === local ? key : `${quoted}: ${local}`;
      if (controlled) fields.push(`${name} = $bindable(${controlled.fallback === "undefined" ? "" : controlled.fallback})`);
      else if (p.initializer && p.prop !== "asChild") fields.push(`${name} = ${this.gen(p.initializer)}`);
      else fields.push(name);
    }
    // Defaults may use props that come before them.
    fields.sort((a, b) => Number(/\$bindable/.test(a)) - Number(/\$bindable/.test(b)));
    if (this.usesRef && !this.refOff) fields.unshift("ref = $bindable(null)");
    if (this.usesChildren) fields.push("children");
    if (spread) fields.push(`...${this.restName}`);
    let type = component.propsTypeNode ? this.gen(component.propsTypeNode) : "";
    if (this.usesRef && !this.refOff && type) {
      this.use("@/lib/node", "type WithRef");
      type = `WithRef<${type}${this.refTag ? `, "${this.refTag}"` : ""}>`;
    }
    const props = fields.length ? `let { ${fields.join(", ")} }${type ? `: ${type}` : ""} = $props();` : "";
    const generics = component.node.typeParameters?.map((t) => this.gen(t)).join(", ");
    const own = this.keepsRest() ? moduleText : "";
    if (this.keepsRest() && moduleSnippets) this.scopes[0].snippets.push(moduleSnippets);
    const code = [
      this.printImports(),
      own,
      [component.doc, props].filter(Boolean).join("\n"),
      this.providers.join("\n"),
      setters.join("\n"),
      this.entries.map((e) => e.text).join("\n"),
      this.derived.join("\n"),
    ].filter((p) => p.trim());
    const allSnippets = [this.keepsRest() ? moduleSnippets : "", snippets].filter(Boolean).join("\n\n");
    const lets = [...this.usedLets].map((n) => this.moduleLets.get(n)).join("\n");
    return `${lets ? `<script lang="ts" module>\n${lets}\n</script>\n\n` : ""}<script lang="ts"${generics ? ` generics="${generics.replace(/"/g, "'")}"` : ""}>\n${code.join("\n\n")}\n</script>\n\n${allSnippets ? allSnippets + "\n\n" : ""}${template}\n`.replace(/--radix-/g, "--bits-");
  }

  /** What is left of the module: data, types, variants, helpers. */
  moduleStatements(): { text: string; snippets: string; names: string[]; types: string[] } {
    const names: string[] = [];
    const types: string[] = [];
    this.target = "module";
    const parts: string[] = [];
    for (const s of this.module.rest) {
      const doc = this.comment(s);
      const exported = isExported(s);
      if (ts.isVariableStatement(s)) {
        const [d] = s.declarationList.declarations;
        const init = d.initializer && unwrap(d.initializer);
        if (isCallTo(init, "createContext")) {
          this.contexts.add(this.text(d.name));
          this.use("@/lib/context", "createContext");
        }
      }
      if (exported) {
        if (ts.isVariableStatement(s)) names.push(...s.declarationList.declarations.map((d) => this.text(d.name)));
        else if (ts.isFunctionDeclaration(s)) names.push(s.name!.text);
        else if (ts.isTypeAliasDeclaration(s) || ts.isInterfaceDeclaration(s)) types.push(s.name.text);
      }
      const text = this.children(s);
      if (ts.isVariableStatement(s) && s.declarationList.flags & ts.NodeFlags.Let) {
        // Changed while the page runs: a variable of the component file, because an imported one cannot be set.
        this.moduleLets.set(this.text(s.declarationList.declarations[0].name), doc + text);
        continue;
      }
      parts.push(`${doc}${this.keepsRest() ? text.replace(/^export /, "") : exported ? text : `export ${text}`}`);
    }
    const snippets = this.scopes[0].snippets.join("\n\n");
    return { text: parts.join("\n\n"), snippets, names, types };
  }
}

const inList = (node: ts.Node, stop?: ts.Node): boolean => Boolean(node.parent) && node.parent !== stop && (ts.isFunctionLike(node.parent) || inList(node.parent, stop));
const returnsJsx = (body: ts.Node): boolean => {
  let found = false;
  const visit = (n: ts.Node) => {
    if (ts.isReturnStatement(n) && n.expression && hasJsx(n.expression)) found = true;
    else if (!ts.isFunctionLike(n)) ts.forEachChild(n, visit);
  };
  visit(body);
  return found;
};
/** How a callback prop is used: only called, or also tested and passed on, so that it matters whether it is there. */
function onlyCalled(symbol: ts.Symbol, root: ts.Node): boolean {
  let ok = true;
  const visit = (node: ts.Node) => {
    if (ts.isIdentifier(node) && checker().getSymbolAtLocation(node) === symbol && !ts.isBindingElement(node.parent)) {
      const p = node.parent;
      const called = ts.isCallExpression(p) && p.expression === node;
      const controlled = ts.isCallExpression(p) && /useControlled/.test(p.expression.getText());
      const passed = ts.isJsxExpression(p) && ts.isJsxAttribute(p.parent);
      if (!called && !controlled && !passed) ok = false;
    }
    ts.forEachChild(node, visit);
  };
  visit(root);
  return ok;
}
/** `onX && …`, `Boolean(onX)`, `onX ? … : …`: asks whether the callback is there. */
function isTest(node: ts.Node): boolean {
  const p = node.parent;
  if (ts.isBinaryExpression(p)) return p.operatorToken.kind !== K.AmpersandAmpersandToken || p.left === node || isTest(p);
  if (ts.isConditionalExpression(p)) return p.condition === node;
  if (ts.isCallExpression(p)) return p.expression.getText() === "Boolean";
  return ts.isPrefixUnaryExpression(p) || ts.isIfStatement(p);
}
/** `() => value`, with brackets around an object. */
const thunk = (value: string) => `() => ${value.startsWith("{") ? `(${value})` : value}`;
const pad = (inside: string) => (/^\s*[<{]/.test(inside) ? "\n" : "") + inside + (/[>}]\s*$/.test(inside) ? "\n" : "");

const PRETTIER = { printWidth: 140, plugins: ["prettier-plugin-svelte"] };
async function write(file: string, text: string, overwrite: boolean) {
  if (existsSync(file) && !overwrite) return;
  mkdirSync(dirname(file), { recursive: true });
  let out = text;
  try {
    out = await format(text, { ...PRETTIER, filepath: file });
  } catch (error) {
    console.log(`  not formatted ${file.replace(OUT, "")}: ${(error as Error).message.split("\n")[0]}`);
  }
  writeFileSync(file, out);
}

type Kind = "ui" | "blocks" | "demos" | "examples";
const SOURCES: Record<Kind, string> = { ui: UI, blocks: BLOCKS, demos: DEMOS, examples: EXAMPLES };

async function port(kind: Kind, name: string, overwrite: boolean) {
  const file = [".tsx", ".ts"].map((ext) => join(SOURCES[kind], name + ext)).find(existsSync)!;
  const source = readModule(file);
  const printer = new Printer(source, kind === "blocks");
  const rest = printer.moduleStatements();
  if (kind === "examples") {
    const left = placeholders(name).join("|");
    let text = printer.print(source.components[0], "", rest.snippets);
    // Nothing is told about the names that the reader brings.
    if (left) text = text.replace(new RegExp(`^ *(?:declare )?(?:const|let) (?:${left})(?:: any)? ?(?:=.*)?;\\n`, "gm"), "");
    text = text.replace(/^ *import \{ [^}]* \} from "\.\/[^"]*";\n/gm, "").replace(/^\/\/ placeholders:.*\n/gm, "").replace(/<script lang="ts">\s*<\/script>\s*/, "");
    await write(join(OUT, "../examples", `${name}.svelte`), text, overwrite);
    return printer.todo;
  }
  const restImports = new Map([...printer.imports].map(([k, v]) => [k, new Set(v)]));
  const head = printer.printImports();
  const keep = printer.keepsRest();
  const folder = kind === "ui" ? join(OUT, "ui", name) : kind === "blocks" ? join(OUT, "blocks") : join(OUT, "../playground/demos");
  if (!keep && rest.snippets) printer.note(`snippets in the data of ${name}: ${rest.snippets.slice(0, 80)}`);
  for (const c of source.components) {
    let text = printer.print(c, rest.text, rest.snippets);
    if (keep) {
      for (const [from, specs] of restImports) for (const s of specs) printer.use(from, s);
      text = text.replace(/(<script lang="ts"(?! module)[^>]*>\n)(?:import [\s\S]*?;\n)*/, (_, open: string) => `${open}${printer.printImports()}\n`);
    }
    await write(join(folder, `${printer.fileOf(c.name)}.svelte`), text, overwrite);
  }
  if (!keep && rest.text.trim()) await write(join(folder, `${name}.ts`), `${head}\n\n${rest.text}\n${rest.snippets ? `/* PORT\n${rest.snippets}\n*/\n` : ""}`.replace(/--radix-/g, "--bits-"), overwrite);
  if (kind === "ui") {
    const lines = source.components.filter((c) => c.exported).map((c) => `export { default as ${c.name} } from "./${c.name}.svelte";`);
    if (rest.names.length) lines.push(`export { ${rest.names.join(", ")} } from "./${name}";`);
    if (rest.types.length) lines.push(`export type { ${rest.types.join(", ")} } from "./${name}";`);
    await write(join(folder, "index.ts"), lines.join("\n") + "\n", overwrite);
  }
  return printer.todo;
}

async function main() {
  const args = process.argv.slice(2);
  const overwrite = args.includes("--overwrite");
  const wanted = args.filter((a) => !a.startsWith("--"));
  if (wanted.some((a) => a.startsWith("demos"))) writeDemos();
  if (wanted.some((a) => a.startsWith("examples"))) writeExamples();
  const items = wanted.flatMap((a): [Kind, string][] => {
    const [kind, name] = a.split("/") as [Kind, string?];
    return name ? [[kind, name]] : listSources(SOURCES[kind]).map((n) => [kind, n]);
  });
  let open = 0;
  for (const [kind, name] of items) {
    try {
      const todo = [...new Set(await port(kind, name, overwrite))];
      open += todo.length;
      if (todo.length) console.log(`${kind}/${name}:\n  ${todo.join("\n  ")}`);
    } catch (error) {
      console.log(`${kind}/${name}: FAILED ${(error as Error).stack?.split("\n").slice(0, 4).join("\n")}`);
    }
  }
  console.log(`${items.length} ported, ${open} places to check by hand`);
}

void main();

/**
 * Ports React components and blocks to Vue single file components, as a first draft that is then finished by hand:
 *
 *   npx tsx scripts/port/vue.ts ui/tag-input blocks/cart    (or `ui`, `blocks` for all of them)
 *
 * `demos` ports the demos of `/preview` and the docs to `packages/vue/playground/demos`.
 *
 * It writes to `packages/vue/src` and marks what it could not translate with `TODO(port)`. Files that are already there
 * are kept unless `--overwrite` is given. The rules are in `packages/vue/CONTRIBUTING.md`.
 */
import ts from "typescript";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { format } from "prettier";
import { writeDemos } from "./demos";
import { placeholders, writeExamples } from "./examples";
import { BLOCKS, DEMOS, EXAMPLES, ROOT, UI, docOf, getProgram, hasJsx, isExported, listSources, readModule, type ComponentInfo, type ModuleInfo } from "./react";
import { sameText } from "./vue-text";
import { EVENTS, HTML_ATTRS, REKA, UNITLESS, VOID_TAGS, kebab, lowerFirst, pascal } from "./names";

const OUT = join(ROOT, "packages/vue/src");
const checker = () => getProgram().getTypeChecker();

type Binding =
  | { kind: "prop" }
  | { kind: "node"; name: string }
  | { kind: "children" }
  | { kind: "class" }
  | { kind: "ref" } // a Vue ref or computed: `.value` in the script
  | { kind: "member"; of: string; ref: boolean; name: string } // from `const { name } = something`
  | { kind: "setter"; state: string }
  | { kind: "elementRef" }
  | { kind: "variable" } // `useRef` that holds a plain value
  | { kind: "emit"; event: string; count: number }
  | { kind: "callback" }
  | { kind: "rest" }
  | { kind: "whole" }
  | { kind: "text"; text: string } // replaced by this text
  | { kind: "jsx"; node: ts.Expression }
  | { kind: "render"; node: ts.ArrowFunction }
  | { kind: "context"; default: string }
  | { kind: "primitive"; tag: string } // `asChild ? Slot.Root : "button"`
  | { kind: "local" };

type Mode = "script" | "template";
/** Names a template expression may use besides its own (Vue's list). */
const TEMPLATE_GLOBALS = new Set(
  "Infinity,undefined,NaN,isFinite,isNaN,parseFloat,parseInt,decodeURI,decodeURIComponent,encodeURI,encodeURIComponent,Math,Number,Date,Array,Object,Boolean,String,RegExp,Map,Set,JSON,Intl,BigInt,console,Error,Symbol".split(","),
);
const REACT_EVENT = /^(React\.)?(\w*Event)<?/;

const unwrap = (node: ts.Expression): ts.Expression =>
  ts.isParenthesizedExpression(node) || ts.isAsExpression(node) || ts.isNonNullExpression(node) || ts.isSatisfiesExpression(node) ? unwrap(node.expression) : node;
const isJsx = (node: ts.Node) => ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node) || ts.isJsxFragment(node);
const isNull = (node: ts.Expression) => {
  const n = unwrap(node);
  return n.kind === ts.SyntaxKind.NullKeyword || n.kind === ts.SyntaxKind.FalseKeyword || (ts.isIdentifier(n) && n.text === "undefined") || (ts.isStringLiteral(n) && n.text === "");
};
const isNodeType = (text: string) => /\b(ReactNode|ReactElement|JSX\.Element)\b/.test(text) && !/=>/.test(text);

class Printer {
  bindings = new Map<ts.Symbol, Binding>();
  imports = new Map<string, Set<string>>();
  mode: Mode = "script";
  todo: string[] = [];
  /** Module level contexts and their default. */
  contexts = new Map<string, string>();
  lifted: string[] = [];
  names = new Set<string>();
  component?: ComponentInfo;
  usesSlots = false;
  usesEmit = false;
  attrsAt: "root" | "inner" | null = null;
  /** Depth of `v-for` and inlined functions: their names only exist in the template. */
  templateNames = new Set<ts.Symbol>();

  constructor(
    public module: ModuleInfo,
    public isBlock: boolean,
    public isDemo = false,
  ) {}

  use(from: string, spec: string) {
    if (!this.imports.has(from)) this.imports.set(from, new Set());
    this.imports.get(from)!.add(spec);
  }
  todoMark(text: string) {
    this.todo.push(text);
    return `/* TODO(port): ${text.replace(/\*\//g, "").slice(0, 80)} */`;
  }

  // ---------------------------------------------------------------- symbols

  symbol(id: ts.Identifier): ts.Symbol | undefined {
    if (ts.isShorthandPropertyAssignment(id.parent) && id.parent.name === id) return checker().getShorthandAssignmentValueSymbol(id.parent);
    return checker().getSymbolAtLocation(id);
  }
  binding(id: ts.Identifier) {
    const s = this.symbol(id);
    return s && this.bindings.get(s);
  }
  /** Does the expression read a prop, a state or something computed from them? */
  isReactive(node: ts.Node): boolean {
    if (ts.isIdentifier(node)) {
      const b = this.binding(node);
      if (b) return ["prop", "node", "children", "class", "ref", "callback", "whole", "rest"].includes(b.kind) || (b.kind === "member" && b.ref) || (b.kind === "text" && /\.value/.test(b.text));
      const s = this.symbol(node);
      return Boolean(s && this.reactiveFns.has(s));
    }
    return Boolean(ts.forEachChild(node, (c) => this.isReactive(c) || undefined));
  }
  reactiveFns = new Set<ts.Symbol>();
  /** `props.title` where `props` is the rest: declared, and passed on by hand. */
  restReads = new Set<string>();
  /** The element or component that takes the rest. */
  restTarget?: { name: string; host: boolean; dynamic?: string };

  /** Records the import a name in the source came from. */
  track(id: ts.Identifier) {
    const s = this.symbol(id);
    const decl = s?.declarations?.[0];
    if (!decl) return;
    if (ts.isImportSpecifier(decl)) {
      const from = (decl.parent.parent.parent.moduleSpecifier as ts.StringLiteral).text;
      const name = (decl.propertyName ?? decl.name).text;
      const as = decl.name.text;
      const typeOnly = decl.isTypeOnly || decl.parent.parent.isTypeOnly || this.isTypeName(id);
      this.importOf(from, name, as, typeOnly);
    } else if (decl.getSourceFile() === this.module.source && !this.insideComponent(decl)) this.own(id.text, this.isTypeName(id));
  }
  isTypeName(id: ts.Identifier) {
    let s = this.symbol(id);
    if (s && s.flags & ts.SymbolFlags.Alias) s = checker().getAliasedSymbol(s);
    return Boolean(s && !(s.flags & ts.SymbolFlags.Value));
  }
  insideComponent(node: ts.Node): boolean {
    for (let n: ts.Node | undefined = node.parent; n; n = n.parent) if (ts.isFunctionLike(n) || ts.isBlock(n)) return true;
    return false;
  }
  target: "module" | "component" = "component";
  /** `export const Dialog = DialogPrimitive.Root` */
  aliases = new Map<string, string>();
  /** A top level name of the same React file. */
  own(name: string, type: boolean) {
    const alias = this.aliases.get(name);
    if (alias) return this.use("reka-ui", alias === name ? name : `${alias} as ${name}`);
    const component = this.module.components.find((c) => c.name === name);
    if (component) {
      if (component !== this.component || this.target === "module") this.use(`./${name}.vue`, "default:" + name);
    } else if (this.target === "component" && !this.keepsRest()) this.use(this.moduleFile(), (type ? "type " : "") + name);
  }
  moduleFile() {
    return `./${this.module.name}`;
  }
  /** Small blocks keep their example text in the component's own file. */
  keepsRest() {
    return this.isBlock && this.module.components.length === 1;
  }
  importOf(from: string, name: string, as: string, type: boolean) {
    const spec = (type ? "type " : "") + (name === as ? name : `${name} as ${as}`);
    if (from === "react") return;
    if (from === "radix-ui" || from === "cmdk") return;
    if (from === "@liteds/icons-react") this.use("@liteds/icons-vue", spec);
    else if (this.isDemo && from.startsWith("./")) {
      if (/^[A-Z]/.test(name)) this.use(`./${name}.vue`, `default:${as}`);
      else this.use(from, spec);
    } else if (from.startsWith("./") && !this.isBlock) this.use(`../${from.slice(2)}`, spec);
    else if (from.startsWith("./")) this.use(`./${pascal(from.slice(2))}.vue`, `default:${as}`);
    else this.use(from, spec);
  }

  // ---------------------------------------------------------------- expressions

  text(node: ts.Node) {
    return node.getText(this.module.source);
  }
  /** Copies the source of a node, with the parts that differ in Vue replaced. */
  gen(node: ts.Node): string {
    const special = this.special(node);
    if (special !== null) return special;
    return this.children(node);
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
  in<T>(mode: Mode, run: () => T): T {
    const before = this.mode;
    this.mode = mode;
    const out = run();
    this.mode = before;
    return out;
  }
  ref(name: string) {
    return this.mode === "script" ? `${name}.value` : name;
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
      case "ref":
      case "elementRef":
        return as(this.ref(id.text));
      case "member":
        return as(`${b.ref ? this.ref(b.of) : b.of}${/^\d+$/.test(b.name) ? `[${b.name}]` : `.${b.name}`}`);
      case "text":
        return as(b.text);
      case "setter":
        return as(`(next) => (${this.ref(b.state)} = next)`);
      case "emit":
        return as(b.count === 0 ? `() => emit("${b.event}")` : `(...args) => emit("${b.event}", ...args)`);
      case "node":
        this.usesSlots ||= this.mode === "script";
        return as(`(${b.name} || ${this.mode === "script" ? "slots" : "$slots"}.${b.name})`);
      case "children":
        this.usesSlots ||= this.mode === "script";
        return as(`${this.mode === "script" ? "slots" : "$slots"}.default`);
      case "rest":
        return as("$attrs");
      case "jsx":
        return this.toH(b.node);
      default:
        return id.text;
    }
  }

  special(node: ts.Node): string | null {
    if (ts.isShorthandPropertyAssignment(node)) return this.identifier(node.name);
    if (ts.isIdentifier(node)) return this.identifier(node);
    if (isJsx(node)) return this.toH(node as ts.Expression);
    if (ts.isTypeReferenceNode(node) || ts.isExpressionWithTypeArguments(node)) return this.typeReference(node as ts.TypeReferenceNode);
    if (ts.isIndexedAccessTypeNode(node) && /ComponentProps/.test(this.text(node))) return this.printType(checker().getTypeAtLocation(node));
    if (ts.isPropertyAccessExpression(node)) return this.propertyAccess(node);
    if (ts.isCallExpression(node)) return this.call(node);
    if (ts.isStringLiteral(node) && this.mode === "template" && !node.text.includes("'") && !/[\n\\]/.test(this.text(node))) return `'${this.text(node).slice(1, -1)}'`;
    if (ts.isPropertyAssignment(node) && ts.isIdentifier(node.name)) return `${node.name.text}: ${this.gen(node.initializer)}`;
    if (ts.isJsxAttribute(node)) return "";
    return null;
  }

  propertyAccess(node: ts.PropertyAccessExpression): string | null {
    const name = node.name.text;
    if (ts.isIdentifier(node.expression)) {
      const b = this.binding(node.expression);
      if (name === "current" && b?.kind === "variable") return node.expression.text;
      if (name === "current" && b?.kind === "elementRef") return this.ref(node.expression.text);
      if (name === "current" && !b && /RefObject|Ref</.test(checker().typeToString(checker().getTypeAtLocation(node.expression)))) return `${node.expression.text}.value`;
      if (b?.kind === "whole") return name === "children" ? "$slots.default" : name;
      if (b?.kind === "rest") return name;
      const radix = this.radix(node);
      if (radix) return radix;
    }
    const object = checker().typeToString(checker().getTypeAtLocation(node.expression));
    if (name === "nativeEvent" && REACT_EVENT.test(object)) return this.gen(node.expression);
    if ((name === "currentTarget" || name === "target") && /Event</.test(object)) {
      const type = checker()
        .typeToString(checker().getTypeAtLocation(node))
        .split(" & ")
        .find((t) => /^(HTML|SVG)/.test(t) || t === "Element");
      if (type) return `(${this.gen(node.expression)}.${name} as ${type})`;
    }
    return `${this.gen(node.expression)}${node.questionDotToken ? "?." : "."}${name}`;
  }

  setterValue(state: string, arg: ts.Expression): string {
    const target = this.ref(state);
    const fn = unwrap(arg);
    if (ts.isArrowFunction(fn) && fn.parameters.length <= 1) {
      const param = fn.parameters[0];
      if (!ts.isBlock(fn.body) && (!param || ts.isIdentifier(param.name))) {
        if (param) this.bindings.set(checker().getSymbolAtLocation(param.name)!, { kind: "text", text: target });
        return this.gen(unwrap(fn.body));
      }
      return `(${this.gen(fn)})(${target})`;
    }
    return this.gen(arg);
  }
  call(node: ts.CallExpression): string | null {
    const callee = unwrap(node.expression);
    if (!ts.isIdentifier(callee)) return null;
    const b = this.binding(callee);
    if (b?.kind === "setter") {
      const text = `${this.ref(b.state)} = ${node.arguments.length ? this.setterValue(b.state, node.arguments[0]) : "undefined"}`;
      return ts.isExpressionStatement(node.parent) ? text : `(${text})`;
    }
    if (b?.kind === "emit") {
      this.usesEmit = true;
      return `emit(${[`"${b.event}"`, ...node.arguments.map((a) => this.gen(a))].join(", ")})`.replace(/^emit\("([^"]+)"/, this.mode === "template" ? "emit('$1'" : 'emit("$1"');
    }
    if (b?.kind === "render") return this.todoMark(`render call ${this.text(node)}`);
    return null;
  }

  // ---------------------------------------------------------------- types

  printType(type: ts.Type): string {
    return checker()
      .typeToString(type, undefined, ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseSingleQuotesForStringLiteralType)
      .replace(/React\./g, "")
      .replace(/'/g, '"');
  }
  typeReference(node: ts.TypeReferenceNode | ts.ExpressionWithTypeArguments): string | null {
    const name = this.text(ts.isTypeReferenceNode(node) ? node.typeName : node.expression);
    const args = (node.typeArguments ?? []).map((a) => this.gen(a));
    const vue = (spec: string) => (this.use("vue", `type ${spec}`), spec);
    if (name === "ReactNode") return vue("VNodeChild");
    if (name === "CSSProperties") return vue("CSSProperties");
    if (name === "ComponentType") return vue("Component");
    if (name === "RefObject") return `${vue("Ref")}<${args[0]}>`;
    if (REACT_EVENT.test(name) && args.length) return name === "ChangeEvent" ? "Event" : name;
    if (["KeyboardEvent", "PointerEvent", "MouseEvent", "FocusEvent", "ClipboardEvent", "ChangeEvent", "FormEvent"].includes(name)) return name === "ChangeEvent" || name === "FormEvent" ? "Event" : name;
    if (name === "ComponentProps") {
      const tag = args[0]?.replace(/"/g, "");
      const html: Record<string, string> = { button: "ButtonHTMLAttributes", input: "InputHTMLAttributes", a: "AnchorHTMLAttributes", textarea: "TextareaHTMLAttributes", svg: "SVGAttributes", img: "ImgHTMLAttributes", form: "FormHTMLAttributes", canvas: "CanvasHTMLAttributes", iframe: "IframeHTMLAttributes" };
      return vue(html[tag] ?? "HTMLAttributes");
    }
    return null;
  }

  // ---------------------------------------------------------------- tags

  /** `DialogPrimitive.Content` → `DialogContent` from Reka UI. */
  radix(node: ts.PropertyAccessExpression): string | null {
    if (!ts.isIdentifier(node.expression)) return null;
    const decl = this.symbol(node.expression)?.declarations?.[0];
    if (!decl || !ts.isImportSpecifier(decl)) return null;
    const from = (decl.parent.parent.parent.moduleSpecifier as ts.StringLiteral).text;
    if (from !== "radix-ui") return null;
    const ns = (decl.propertyName ?? decl.name).text;
    const name = REKA[`${ns}.${node.name.text}`] ?? ns + node.name.text;
    this.use("reka-ui", name);
    return name;
  }
  tag(node: ts.JsxTagNameExpression): { name: string; host: boolean; dynamic?: string } {
    const text = this.text(node);
    if (/^[a-z]/.test(text) && !text.includes(".")) return { name: text, host: true };
    if (ts.isPropertyAccessExpression(node)) {
      const radix = this.radix(node);
      if (radix) return { name: radix, host: false };
      if (/^motion\./.test(text)) {
        this.use("motion-v", "motion");
        return { name: text, host: false };
      }
      return { name: "component", host: false, dynamic: this.gen(node) };
    }
    const id = node as ts.Identifier;
    const b = this.binding(id);
    if (b?.kind === "primitive") return { name: "Primitive", host: false };
    if (b || this.templateNames.has(this.symbol(id)!)) return { name: "component", host: false, dynamic: this.identifier(id) };
    this.track(id);
    return { name: id.text, host: false };
  }

  // ---------------------------------------------------------------- attributes

  attr(name: string, value: string): string {
    if (!value.includes('"')) return `${name}="${value}"`;
    if (!value.includes("'")) return `${name}='${value}'`;
    return `${name}="${value.replace(/"/g, "&quot;")}"`;
  }
  expr(node: ts.Expression): string {
    return this.in("template", () => this.gen(node));
  }

  /** The declared prop behind a JSX attribute, to tell an own prop from a native one. */
  propOf(attr: ts.JsxAttribute) {
    const element = attr.parent.parent;
    const type = checker().getContextualType(attr.parent as unknown as ts.Expression);
    const symbol = type?.getProperty(attr.name.getText());
    const decl = symbol?.declarations?.[0];
    const file = decl?.getSourceFile().fileName ?? "";
    return { element, type, symbol, decl, native: /@types\/react/.test(file), own: file.startsWith(join(ROOT, "src")) };
  }

  events(attr: ts.JsxAttribute, host: boolean, tag: string): string {
    const name = attr.name.getText();
    const { type, native } = this.propOf(attr);
    if (host || native) {
      if (name === "onChange") {
        const input = tag === "input" && this.attrText(attr.parent, "type");
        return tag === "select" || (typeof input === "string" && /checkbox|radio|file/.test(input)) ? "change" : "input";
      }
      if ((name === "onFocus" || name === "onBlur") && host && !["input", "textarea", "button", "select", "a"].includes(tag)) return name === "onFocus" ? "focusin" : "focusout";
      if (EVENTS[name]) return EVENTS[name];
      return name.endsWith("Capture") ? `${name.slice(2, -7).toLowerCase()}.capture` : name.slice(2).toLowerCase();
    }
    return eventName(name, (prop) => Boolean(type?.getProperty(prop)));
  }
  attrText(attrs: ts.JsxAttributes, name: string) {
    const found = attrs.properties.find((p): p is ts.JsxAttribute => ts.isJsxAttribute(p) && p.name.getText() === name);
    return found?.initializer ? this.text(found.initializer) : undefined;
  }

  usesTemplateNames(node: ts.Node): boolean {
    if (ts.isIdentifier(node)) {
      const s = this.symbol(node);
      const b = s && this.bindings.get(s);
      return Boolean(s && this.templateNames.has(s)) || (b?.kind === "text" && !/\.value$/.test(b.text));
    }
    return Boolean(ts.forEachChild(node, (c) => this.usesTemplateNames(c) || undefined));
  }
  usesBrowser(node: ts.Node): boolean {
    if (ts.isIdentifier(node) && !(ts.isPropertyAccessExpression(node.parent) && node.parent.name === node) && !(ts.isPropertyAssignment(node.parent) && node.parent.name === node)) {
      const decl = this.symbol(node)?.declarations?.[0];
      if (decl && /typescript\/lib\/lib\./.test(decl.getSourceFile().fileName) && !this.isTypeName(node) && !TEMPLATE_GLOBALS.has(node.text)) return true;
    }
    return Boolean(ts.forEachChild(node, (c) => this.usesBrowser(c) || undefined));
  }
  eventType(fn: ts.ArrowFunction, i: number): string {
    const param = fn.parameters[i];
    const type = checker().getTypeAtLocation(param);
    const text = this.printType(type);
    const react = text.match(/^(\w*Event)</);
    if (react) return ["ChangeEvent", "FormEvent", "SyntheticEvent"].includes(react[1]) ? "Event" : react[1];
    return text;
  }

  handler(event: string, value: ts.Expression, tag: string): string | null {
    const node = unwrap(value);
    if (ts.isIdentifier(node)) {
      const b = this.binding(node);
      if (b?.kind === "setter") return `${b.state} = $event`;
      if (b?.kind === "emit") {
        this.usesEmit = true;
        return b.count === 0 ? `emit('${b.event}')` : b.count === 1 ? `emit('${b.event}', $event)` : `(...args) => emit('${b.event}', ...args)`;
      }
      return this.expr(node);
    }
    if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken) {
      const right = unwrap(node.right);
      if (ts.isArrowFunction(right) && !ts.isBlock(right.body)) return `${this.expr(node.left)} && ${this.handler(event, right, tag)}`;
    }
    if (ts.isConditionalExpression(node) && isNull(node.whenFalse)) {
      const inner = unwrap(node.whenTrue);
      if (ts.isArrowFunction(inner) && !ts.isBlock(inner.body)) return `${this.expr(node.condition)} && ${this.handler(event, inner, tag)}`;
      return `${this.expr(node.condition)} && ${this.expr(inner)}($event)`;
    }
    if (!ts.isArrowFunction(node)) return this.expr(node);
    let body: ts.Node = node.body;
    if (ts.isBlock(body) && body.statements.length === 1 && ts.isExpressionStatement(body.statements[0])) body = body.statements[0].expression;
    const [param] = node.parameters;
    if (!ts.isBlock(body) && node.parameters.length <= 1 && (!param || ts.isIdentifier(param.name)) && !this.usesBrowser(body)) {
      const isCall = ts.isExpression(body as ts.Expression) && !ts.isObjectLiteralExpression(unwrap(body as ts.Expression));
      if (isCall) {
        if (param) this.bindings.set(checker().getSymbolAtLocation(param.name)!, { kind: "text", text: "$event" });
        const text = this.expr(unwrap(body as ts.Expression)).replace(/^\((\w+ = [\s\S]*)\)$/, "$1");
        if (param) this.bindings.delete(checker().getSymbolAtLocation(param.name)!);
        return text;
      }
    }
    if (this.usesTemplateNames(node)) {
      if (this.usesBrowser(node)) this.todoMark(`handler uses the browser: ${this.text(node).slice(0, 60)}`);
      return this.in("template", () => this.children(node));
    }
    // Lifted into the script.
    const base = `on${pascal(tag.replace(/^component$/, "").replace(/\W/g, "-"))}${pascal(event.replace(/^update:/, "update-").replace(/\W/g, "-"))}`;
    let name = base;
    for (let n = 2; this.names.has(name); n += 1) name = base + n;
    this.names.add(name);
    const params = node.parameters.map((p, i) => `${this.text(p.name)}: ${this.eventType(node, i)}`).join(", ");
    const code = this.in("script", () => (ts.isBlock(node.body) ? this.gen(node.body) : `{ ${this.gen(node.body)}; }`));
    this.lifted.push(`\nfunction ${name}(${params}) ${code}`);
    return name;
  }

  style(node: ts.Expression): string {
    const object = unwrap(node);
    if (!ts.isObjectLiteralExpression(object)) return this.expr(object);
    const parts = object.properties.map((p) => {
      if (!ts.isPropertyAssignment(p)) return this.in("template", () => this.gen(p));
      const name = this.text(p.name).replace(/"/g, "");
      const value = unwrap(p.initializer);
      const type = checker().getTypeAtLocation(value);
      const number = ts.isNumericLiteral(value) ? value.text !== "0" : Boolean(type.flags & ts.TypeFlags.NumberLike) || (type.isUnion() && type.types.some((t) => t.flags & ts.TypeFlags.NumberLike));
      const key = ts.isComputedPropertyName(p.name) ? this.expr(p.name as unknown as ts.Expression) : /^\w+$/.test(name) ? name : `'${name}'`;
      const text = this.expr(p.initializer);
      if (!number || UNITLESS.has(name) || name.startsWith("--")) return `${key}: ${text}`;
      if (type.isUnion() && type.types.some((t) => !(t.flags & ts.TypeFlags.NumberLike))) return `${key}: ${this.todoMark("px")} ${text}`;
      return `${key}: ${ts.isNumericLiteral(value) ? `'${value.text}px'` : `\`\${${text}}px\``}`;
    });
    return `{ ${parts.join(", ")} }`;
  }

  /** Attributes of an element, and the slots its JSX props become. */
  attributes(attrs: ts.JsxAttributes, tag: { name: string; host: boolean; dynamic?: string }, isRoot: boolean) {
    const out: string[] = [];
    const slots: string[] = [];
    let spreadsRest = false;
    const used = new Set<ts.Node>();
    if (tag.dynamic) out.push(this.attr(":is", tag.dynamic));
    const find = (name: string) => attrs.properties.find((p): p is ts.JsxAttribute => ts.isJsxAttribute(p) && p.name.getText() === name);
    // `value={x} onValueChange={setX}` → v-model
    for (const p of attrs.properties) {
      if (!ts.isJsxAttribute(p) || !p.initializer || !ts.isJsxExpression(p.initializer) || !p.initializer.expression) continue;
      const name = p.name.getText();
      const handler = unwrap(p.initializer.expression);
      const [valueName, model] =
        name === "onChange" && this.events(p, tag.host, tag.name) === "input"
          ? ["value", ""]
          : /^on\w+Change$/.test(name) && !tag.host
            ? [lowerFirst(name.slice(2, -6)), ""]
            : ["", ""];
      const value = valueName && find(valueName);
      if (!value || !value.initializer || !ts.isJsxExpression(value.initializer) || !value.initializer.expression) continue;
      const read = unwrap(value.initializer.expression);
      if (!ts.isIdentifier(read) || this.binding(read)?.kind !== "ref") continue;
      let state: string | undefined;
      if (ts.isIdentifier(handler)) {
        const b = this.binding(handler);
        if (b?.kind === "setter") state = b.state;
      } else if (ts.isArrowFunction(handler) && !ts.isBlock(handler.body) && ts.isCallExpression(handler.body) && ts.isIdentifier(handler.body.expression)) {
        const b = this.binding(handler.body.expression);
        const arg = handler.body.arguments[0];
        if (b?.kind === "setter" && arg && /^\w+\.(target|currentTarget)\.value$/.test(this.text(arg))) state = b.state;
      }
      if (state !== read.text) continue;
      const arg = modelName(valueName);
      out.push(this.attr(`v-model${model}${arg === "modelValue" ? "" : `:${kebab(arg)}`}`, state));
      used.add(p).add(value);
    }
    for (const p of attrs.properties) {
      if (used.has(p)) continue;
      if (ts.isJsxSpreadAttribute(p)) {
        const e = unwrap(p.expression);
        const b = ts.isIdentifier(e) ? this.binding(e) : undefined;
        if (b?.kind === "rest" || b?.kind === "whole") {
          spreadsRest = true;
          this.restTarget = tag;
          for (const read of this.restReads) out.push(`:${HTML_ATTRS[read] ?? kebab(read)}="${read}"`);
          if (isRoot) this.attrsAt = "root";
          else {
            this.attrsAt = "inner";
            out.push(`v-bind="$attrs"`);
          }
        } else out.push(this.attr("v-bind", this.expr(p.expression)));
        continue;
      }
      const name = p.name.getText();
      if (name === "key" || name === "suppressHydrationWarning") continue;
      const init = p.initializer;
      const value = init && ts.isJsxExpression(init) ? init.expression : init && ts.isStringLiteral(init) ? init : undefined;
      const choice = value && unwrap(value as ts.Expression);
      if (/^on[A-Z]/.test(name) && choice && !tag.host && !name.endsWith("Change") && (ts.isBinaryExpression(choice) || ts.isConditionalExpression(choice))) {
        // Only sometimes a handler: the component may look at whether there is one.
        const [when, then] = ts.isBinaryExpression(choice) ? [choice.left, choice.right] : [choice.condition, choice.whenTrue];
        const other = ts.isConditionalExpression(choice) ? this.expr(choice.whenFalse) : "undefined";
        out.push(this.attr(`:${kebab(name)}`, `${this.expr(when)} ? ${this.expr(then)} : ${other}`));
        continue;
      }
      if (/^on[A-Z]/.test(name) && value) {
        const event = this.events(p, tag.host, tag.name);
        const text = this.handler(event, value as ts.Expression, tag.host ? tag.name : tag.dynamic ? "" : tag.name);
        if (text) out.push(this.attr(`@${event.includes(":") ? event.replace(/:(.*)/, (_, n: string) => `:${kebab(n)}`) : kebab(event)}`, text));
        continue;
      }
      if (name === "ref" && value) {
        const e = unwrap(value as ts.Expression);
        out.push(ts.isIdentifier(e) && this.binding(e)?.kind === "elementRef" ? `ref="${e.text}"` : this.attr(":ref", `${this.expr(value as ts.Expression)}${this.todoMark("ref")}`));
        continue;
      }
      if (name === "style" && value) {
        out.push(this.attr(":style", this.style(value as ts.Expression)));
        continue;
      }
      if (name === "dangerouslySetInnerHTML" && value) {
        const object = unwrap(value as ts.Expression) as ts.ObjectLiteralExpression;
        out.push(this.attr("v-html", this.expr((object.properties[0] as ts.PropertyAssignment).initializer)));
        continue;
      }
      const { decl, type } = this.propOf(p);
      const declared = decl && ts.isPropertySignature(decl) && decl.type ? decl.type.getText() : "";
      if (!tag.host && declared && isNodeType(declared) && value && !ts.isStringLiteral(value)) {
        const e = unwrap(value as ts.Expression);
        const b = ts.isIdentifier(e) ? this.binding(e) : undefined;
        if (hasJsx(e) || b?.kind === "node" || b?.kind === "jsx") {
          const cond = b?.kind === "node" ? ` v-if="${b.name} || $slots.${b.name}"` : "";
          slots.push(`<template${cond} #${name}>${this.childExpression(e)}</template>`);
          continue;
        }
      }
      let target = tag.host ? (HTML_ATTRS[name] ?? name) : name === "className" ? "class" : HTML_ATTRS[name] && !type?.getProperty(name)?.declarations?.some((d) => d.getSourceFile().fileName.startsWith(join(ROOT, "src"))) ? HTML_ATTRS[name] : kebab(name);
      if (tag.host && target === "defaultValue") target = "value";
      if (!tag.host && ["value", "checked", "pressed"].includes(name) && type && hasChange(type, name)) target = "model-value";
      if (!value) out.push(target);
      else if (ts.isStringLiteral(value)) out.push(this.attr(target, value.text));
      else {
        const e = unwrap(value as ts.Expression);
        if (ts.isStringLiteral(e)) out.push(this.attr(target, e.text));
        else if (e.kind === ts.SyntaxKind.TrueKeyword && !/^(aria|data)-/.test(target)) out.push(target);
        else {
          const text = this.expr(e);
          out.push(this.attr(`:${target}`, text));
        }
      }
    }
    return { out, slots, spreadsRest };
  }

  // ---------------------------------------------------------------- JSX → template

  /** `dirs` go on the element that is printed: v-if, v-for, key. */
  jsx(node: ts.Expression, dirs: string[] = [], isRoot = false): string {
    node = unwrap(node);
    if (ts.isJsxFragment(node)) {
      const inside = this.jsxChildren(node.children);
      return dirs.length ? `<template ${dirs.join(" ")}>${padTags(inside)}</template>` : inside;
    }
    const opening = ts.isJsxElement(node) ? node.openingElement : (node as ts.JsxSelfClosingElement);
    const name = this.text(opening.tagName);
    const kids = ts.isJsxElement(node) ? node.children : undefined;
    if (name === "Fragment") {
      const key = this.keyOf(node);
      return `<template ${[...dirs, ...(key ? [key] : [])].join(" ")}>${this.jsxChildren(kids!)}</template>`;
    }
    if (/\.Provider$/.test(name) && /Context|Morph/.test(name)) {
      const context = name.replace(/\.Provider$/, "");
      const value = opening.attributes.properties.find((p): p is ts.JsxAttribute => ts.isJsxAttribute(p) && p.name.getText() === "value")!;
      const e = (value.initializer as ts.JsxExpression).expression!;
      this.use("vue", "provide");
      this.use("vue", "computed");
      this.track((opening.tagName as ts.PropertyAccessExpression).expression as ts.Identifier);
      this.lifted.push(`provide(${context}, computed(() => (${this.in("script", () => this.gen(e))})));`);
      const only = kids!.filter((k) => !(ts.isJsxText(k) && k.containsOnlyTriviaWhiteSpaces));
      if (only.length === 1 && isJsx(only[0])) return this.jsx(only[0] as ts.Expression, dirs, isRoot);
      return dirs.length ? `<template ${dirs.join(" ")}>${this.jsxChildren(kids!)}</template>` : this.jsxChildren(kids!);
    }
    const tag = this.tag(opening.tagName);
    if (name === "NextLink" || name === "Image") this.todoMark(name);
    const { out, slots, spreadsRest } = this.attributes(opening.attributes, tag, isRoot);
    const b = ts.isIdentifier(opening.tagName) ? this.binding(opening.tagName) : undefined;
    if (b?.kind === "primitive") {
      out.unshift(`as="${b.tag}"`, `:as-child="asChild"`);
      this.use("reka-ui", "Primitive");
    }
    const key = this.keyOf(node);
    const comments = this.comments(opening);
    let inside = kids ? this.jsxChildren(kids) : "";
    if (!kids && spreadsRest && !VOID_TAGS.has(tag.name) && this.component?.propsType?.getProperty("children")) inside = "<slot />";
    if (slots.length) inside = joinTags(slots.join("\n"), inside.trim() && !/^\s*</.test(inside) ? `<template #default>${inside}</template>` : inside);
    inside = inside && padTags(inside);
    const attrs = [...dirs, ...(key ? [key] : []), ...out].join("\n");
    const open = `<${tag.name}${attrs ? ` ${attrs}` : ""}`;
    const element = VOID_TAGS.has(tag.name) && tag.host ? `${open} />` : inside ? `${open}>${inside}</${tag.name}>` : tag.host ? `${open}></${tag.name}>` : `${open} />`;
    return comments && !dirs.some((d) => d.startsWith("v-else")) ? comments + element : element;
  }
  liftedKeys = new Set<ts.Node>();
  /** Vue wants the key of `<template v-for>` on the template, not on what is in it. */
  liftKey(node: ts.Expression): string | null {
    const n = unwrap(node);
    if (isJsx(n)) {
      const key = this.keyOf(n)?.replace(/^:?key=["']([\s\S]*)["']$/, "$1") ?? null;
      this.liftedKeys.add(n);
      return key;
    }
    if (ts.isBinaryExpression(n)) return this.liftKey(n.right);
    if (ts.isConditionalExpression(n)) {
      const yes = this.liftKey(n.whenTrue);
      const no = this.liftKey(n.whenFalse);
      return yes && no && yes !== no ? `${this.expr(n.condition)} ? ${yes} : ${no}` : (yes ?? no);
    }
    if (ts.isIdentifier(n)) {
      const b = this.binding(n);
      if (b?.kind === "jsx") return this.liftKey(b.node);
    }
    if (ts.isCallExpression(n) && ts.isIdentifier(n.expression)) this.todoMark(`key of ${this.text(n).slice(0, 50)}`);
    return null;
  }
  keyOf(node: ts.Expression): string | null {
    if (this.liftedKeys.has(node)) return null;
    if (!ts.isJsxElement(node) && !ts.isJsxSelfClosingElement(node)) return null;
    const attrs = (ts.isJsxElement(node) ? node.openingElement : node).attributes;
    const key = attrs.properties.find((p): p is ts.JsxAttribute => ts.isJsxAttribute(p) && p.name.getText() === "key");
    if (!key?.initializer) return null;
    return ts.isJsxExpression(key.initializer) ? this.attr(":key", this.expr(key.initializer.expression!)) : `key=${this.text(key.initializer)}`;
  }
  /** `// why` between attributes becomes a comment above the element. */
  comments(opening: ts.JsxOpeningLikeElement) {
    const src = this.module.source.text;
    const found: string[] = [];
    for (const p of opening.attributes.properties)
      for (const r of ts.getLeadingCommentRanges(src, p.getFullStart()) ?? []) found.push(src.slice(r.pos, r.end).replace(/^\/\/\s?|^\/\*+\s?|\s?\*+\/$/g, ""));
    return found.length ? `<!-- ${found.join(" ").replace(/\s+/g, " ")} -->\n` : "";
  }

  jsxText(node: ts.JsxText): string {
    const lines = node.text.split("\n");
    if (lines.length === 1) return escapeText(node.text);
    return escapeText(
      lines
        .map((line, i) => (i === 0 ? line.trimEnd() : i === lines.length - 1 ? line.trimStart() : line.trim()))
        .filter((line) => line)
        .join(" "),
    );
  }
  jsxChildren(children: ts.NodeArray<ts.JsxChild>): string {
    return children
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
      .filter(Boolean)
      .reduce(joinTags, "");
  }

  isNodeExpression(node: ts.Expression): boolean {
    const n = unwrap(node);
    if (hasJsx(n)) return true;
    if (ts.isIdentifier(n)) {
      const b = this.binding(n);
      if (b) return ["node", "children", "jsx", "render"].includes(b.kind);
    }
    if (ts.isCallExpression(n) && ts.isIdentifier(n.expression)) {
      const b = this.binding(n.expression);
      return b?.kind === "render" || b?.kind === "children";
    }
    if (ts.isBinaryExpression(n) && [ts.SyntaxKind.AmpersandAmpersandToken, ts.SyntaxKind.QuestionQuestionToken, ts.SyntaxKind.BarBarToken].includes(n.operatorToken.kind)) return this.isNodeExpression(n.right) || (n.operatorToken.kind !== ts.SyntaxKind.AmpersandAmpersandToken && this.isNodeExpression(n.left));
    if (ts.isConditionalExpression(n)) return this.isNodeExpression(n.whenTrue) || this.isNodeExpression(n.whenFalse);
    return false;
  }
  condition(node: ts.Expression) {
    // `count > 0 &&` stays; `{list.length && …}` too: Vue shows nothing for a falsy v-if.
    return this.expr(unwrap(node));
  }

  /** Something between the tags: an element, a list, a condition, a slot or text. */
  childExpression(node: ts.Expression, dirs: string[] = [], isRoot = false): string {
    const n = unwrap(node);
    if (ts.isArrowFunction(n)) {
      // `{(active) => <…>}`: a slot with values.
      for (const p of n.parameters) this.addNames(p.name);
      const body = ts.isBlock(n.body) ? this.locals(n.body) : n.body;
      return `<template #default="{ ${n.parameters.map((p) => this.text(p.name)).join(", ")} }">${body ? padTags(this.childExpression(body)) : ""}</template>`;
    }
    const wrap = (inside: string) => (dirs.length ? `<template ${dirs.join(" ")}>${inside}</template>` : inside);
    if (isJsx(n)) return this.jsx(n, dirs, isRoot);
    if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) return wrap(escapeText(n.text));
    if (isNull(n)) return "";
    if (ts.isIdentifier(n)) {
      const b = this.binding(n);
      if (b?.kind === "children") return dirs.length ? `<slot ${dirs.join(" ")} />` : "<slot />";
      if (b?.kind === "node") return dirs.length ? `<slot ${dirs.join(" ")} name="${b.name}">{{ ${b.name} }}</slot>` : `<slot name="${b.name}">{{ ${b.name} }}</slot>`;
      if (b?.kind === "jsx") return this.childExpression(b.node, dirs, isRoot);
    }
    if (ts.isPropertyAccessExpression(n) && ts.isIdentifier(n.expression) && this.binding(n.expression)?.kind === "whole" && n.name.text === "children") return wrap("<slot />");
    if (ts.isBinaryExpression(n) && n.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken && !dirs.some((d) => d.startsWith("v-for"))) {
      if (this.isNodeExpression(n.right) || dirs.length || true) {
        const left = this.condition(n.left);
        if (!dirs.length) return this.childExpression(n.right, [this.attr("v-if", left)], isRoot);
        return wrap(this.childExpression(n));
      }
    }
    if (ts.isBinaryExpression(n) && [ts.SyntaxKind.QuestionQuestionToken, ts.SyntaxKind.BarBarToken].includes(n.operatorToken.kind) && this.isNodeExpression(n)) {
      const left = unwrap(n.left);
      const b = ts.isIdentifier(left) ? this.binding(left) : undefined;
      if (b?.kind === "node") return wrap(`<slot name="${b.name}"><template v-if="${b.name}">{{ ${b.name} }}</template>${this.childExpression(n.right, ["v-else"])}</slot>`);
      if (b?.kind === "children") return wrap(`<slot>${this.childExpression(n.right)}</slot>`);
      if (!this.isNodeExpression(left)) return wrap(`<template v-if="${this.condition(left)}">{{ ${this.expr(left)} }}</template>${this.childExpression(n.right, ["v-else"])}`);
    }
    if (ts.isConditionalExpression(n) && this.isNodeExpression(n)) {
      if (dirs.length && !dirs[0].startsWith("v-else")) return wrap(this.childExpression(n));
      const chain = (c: ts.ConditionalExpression, first: boolean): string => {
        const cond = this.condition(c.condition);
        const no = unwrap(c.whenFalse);
        const yes = unwrap(c.whenTrue);
        if (isNull(yes) && first) return this.childExpression(no, [this.attr("v-if", `!(${cond})`)], isRoot);
        const head = this.childExpression(yes, [this.attr(first ? "v-if" : "v-else-if", cond)], isRoot) || `<template ${this.attr(first ? "v-if" : "v-else-if", cond)}></template>`;
        if (isNull(no)) return head;
        if (ts.isConditionalExpression(no) && this.isNodeExpression(no)) return head + chain(no, false);
        if (ts.isBinaryExpression(no) && no.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken) return head + this.childExpression(no.right, [this.attr("v-else-if", this.condition(no.left))], isRoot);
        return head + this.childExpression(no, ["v-else"], isRoot);
      };
      return dirs.length ? wrap(chain(n, true)) : chain(n, true);
    }
    if (ts.isCallExpression(n)) {
      const callee = n.expression;
      if (ts.isPropertyAccessExpression(callee) && ["map", "flatMap"].includes(callee.name.text) && n.arguments.length === 1) {
        const loop = this.loop(callee.expression, n.arguments[0], dirs);
        if (loop !== null) return loop;
      }
      if (ts.isPropertyAccessExpression(callee) && this.text(callee) === "Array.from" && n.arguments[1]) {
        const object = unwrap(n.arguments[0]);
        if (ts.isObjectLiteralExpression(object)) {
          const length = object.properties[0];
          const count = ts.isPropertyAssignment(length) ? this.expr(length.initializer) : "length";
          const loop = this.loop(count, n.arguments[1], dirs);
          if (loop !== null) return loop;
        }
        const loop = this.loop(n.arguments[0], n.arguments[1], dirs);
        if (loop !== null) return loop;
      }
      if (ts.isIdentifier(callee)) {
        const b = this.binding(callee);
        if (b?.kind === "render") return this.inline(b.node, n.arguments, dirs, isRoot);
        if (b?.kind === "children") return wrap(`<slot ${n.arguments.map((a) => (ts.isIdentifier(a) ? `:${kebab(a.text)}="${this.expr(a)}"` : this.attr(":value", this.expr(a)))).join(" ")} />`);
      }
    }
    const type = this.printType(checker().getTypeAtLocation(n));
    if (/ReactNode|ReactElement|JSX\.Element|ReactPortal|Iterable</.test(type) && !dirs.some((d) => d === "v-slot")) {
      this.use(this.isBlock ? "@/components/ui/render-node" : "../render-node", "RenderNode");
      return `<RenderNode ${[...dirs, this.attr(":node", this.expr(n))].join(" ")} />`;
    }
    return wrap(`{{ ${this.expr(n)} }}`);
  }

  /** Consts inside a `.map()` or a render function: put in place where they are used. */
  locals(body: ts.Block): ts.Expression | null {
    let result: ts.Expression | null = null;
    for (const s of body.statements) {
      if (ts.isVariableStatement(s)) {
        for (const d of s.declarationList.declarations) {
          const symbol = checker().getSymbolAtLocation(d.name);
          if (d.initializer && !ts.isIdentifier(d.name)) {
            const whole = this.in("template", () => this.gen(d.initializer!));
            const of = /^[\w.$[\]]+$/.test(whole) ? whole : `(${whole})`;
            d.name.elements.forEach((el, i) => {
              if (!ts.isBindingElement(el)) return;
              const part = checker().getSymbolAtLocation(el.name);
              if (!part || el.initializer) return void this.todoMark(`local ${this.text(d).slice(0, 60)}`);
              this.bindings.set(part, { kind: "text", text: ts.isArrayBindingPattern(d.name) ? `${of}[${i}]` : `${of}.${this.text(el.propertyName ?? el.name)}` });
            });
          } else if (!symbol || !d.initializer || !ts.isIdentifier(d.name)) this.todoMark(`local ${this.text(d).slice(0, 60)}`);
          else if (hasJsx(d.initializer)) {
            const fn = unwrap(d.initializer);
            this.bindings.set(symbol, ts.isArrowFunction(fn) ? { kind: "render", node: fn } : { kind: "jsx", node: d.initializer });
          } else {
            const text = this.in("template", () => this.gen(d.initializer!));
            this.bindings.set(symbol, { kind: "text", text: /^[\w.$]+$|^\[[^\]]*\]$/.test(text) ? text : `(${text})` });
          }
        }
      } else if (ts.isReturnStatement(s) && s.expression) result = s.expression;
      else this.todoMark(`statement in a list: ${this.text(s).slice(0, 60)}`);
    }
    return result;
  }
  loop(list: ts.Expression | string, callback: ts.Expression, dirs: string[]): string | null {
    const fn = unwrap(callback);
    if (!ts.isArrowFunction(fn)) return null;
    for (const p of fn.parameters) this.addNames(p.name);
    const source = typeof list === "string" ? list : this.expr(list);
    const names = fn.parameters.map((p) => this.text(p.name));
    const each = names.length > 1 ? `(${names.join(", ")})` : (names[0] ?? "_");
    const body = ts.isBlock(fn.body) ? this.locals(fn.body) : fn.body;
    if (!body) return null;
    const directive = this.attr("v-for", `${each} in ${source}`);
    const item = unwrap(body);
    const key = isJsx(item) ? null : this.liftKey(item);
    const inside = isJsx(item) ? this.jsx(item, [directive]) : `<template ${[directive, ...(key ? [this.attr(":key", key)] : [])].join(" ")}>${padTags(this.childExpression(item))}</template>`;
    return dirs.length ? `<template ${dirs.join(" ")}>${inside}</template>` : inside;
  }
  addNames(name: ts.BindingName) {
    if (ts.isIdentifier(name)) this.templateNames.add(checker().getSymbolAtLocation(name)!);
    else for (const el of name.elements) if (ts.isBindingElement(el)) this.addNames(el.name);
  }
  depth = 0;
  /** `row(item)` where `row` is a function in the component: its JSX, with the arguments filled in. */
  inline(fn: ts.ArrowFunction, args: ts.NodeArray<ts.Expression>, dirs: string[], isRoot: boolean): string {
    if (this.depth > 6) return `<!-- ${this.todoMark("recursive render function")} -->`;
    this.depth += 1;
    const before = new Map(this.bindings);
    fn.parameters.forEach((p, i) => {
      const symbol = checker().getSymbolAtLocation(p.name);
      if (!symbol) return void this.todoMark(`parameter ${this.text(p)}`);
      const arg = args[i] ?? p.initializer;
      if (arg && this.isNodeExpression(arg)) return void this.bindings.set(symbol, { kind: "jsx", node: arg });
      const target = arg && ts.isIdentifier(unwrap(arg)) ? before.get(this.symbol(unwrap(arg) as ts.Identifier)!) : undefined;
      if (target && ["elementRef", "callback", "emit"].includes(target.kind)) this.todoMark(`argument ${this.text(arg)}`);
      const text = arg ? this.expr(arg) : "undefined";
      this.bindings.set(symbol, { kind: "text", text: /^[\w.$']+$/.test(text) ? text : `(${text})` });
    });
    const body = ts.isBlock(fn.body) ? this.locals(fn.body) : fn.body;
    const out = body ? this.childExpression(body, dirs, isRoot) : "";
    this.depth -= 1;
    return out;
  }

  // ---------------------------------------------------------------- JSX → h()

  toH(node: ts.Expression): string {
    node = unwrap(node);
    if (ts.isJsxFragment(node)) return this.todoMark(`fragment in script ${this.text(node)}`);
    if (!isJsx(node)) return this.gen(node);
    this.use("vue", "h");
    const opening = ts.isJsxElement(node) ? node.openingElement : (node as ts.JsxSelfClosingElement);
    const tag = this.tag(opening.tagName);
    const props = opening.attributes.properties.flatMap((p) => {
      if (!ts.isJsxAttribute(p)) return [`...${this.gen((p as ts.JsxSpreadAttribute).expression)}`];
      const name = p.name.getText();
      const key = name === "className" ? "class" : tag.host ? (HTML_ATTRS[name] ?? name) : name;
      const value = !p.initializer ? "true" : ts.isJsxExpression(p.initializer) ? this.gen(p.initializer.expression!) : this.text(p.initializer);
      return [`${/^\w+$/.test(key) ? key : `"${key}"`}: ${value}`];
    });
    const kids = ts.isJsxElement(node)
      ? node.children.flatMap((c) => {
          if (ts.isJsxText(c)) return this.jsxText(c).trim() ? [JSON.stringify(this.jsxText(c))] : [];
          if (ts.isJsxExpression(c)) return c.expression ? [this.gen(c.expression)] : [];
          return [this.toH(c as unknown as ts.Expression)];
        })
      : [];
    const name = tag.dynamic ?? (tag.host ? `"${tag.name}"` : tag.name);
    const inside = kids.length ? `, ${tag.host ? "" : "() => "}[${kids.join(", ")}]` : "";
    return `h(${name}${props.length || inside ? `, { ${props.join(", ")} }` : ""}${inside})`;
  }

  // ---------------------------------------------------------------- component body

  /** Prints a component as a single file component. */
  print(component: ComponentInfo, moduleText: string): string {
    this.component = component;
    this.imports = new Map();
    this.lifted = [];
    this.names = new Set();
    this.target = "component";
    this.attrsAt = null;
    this.restTarget = undefined;
    this.usesSlots = this.usesEmit = false;
    const script: string[] = [];
    const { props, emits } = this.props(component);
    const refs = this.elementRefs(component);
    let template = "";
    const returns: { condition?: string; node: ts.Expression }[] = [];
    this.mode = "script";
    for (const s of component.body) {
      if (ts.isReturnStatement(s)) {
        if (s.expression) returns.push({ node: s.expression });
      } else if (ts.isIfStatement(s) && !s.elseStatement && hasReturn(s.thenStatement)) {
        const then = ts.isBlock(s.thenStatement) ? s.thenStatement : null;
        const ret = then ? then.statements.find(ts.isReturnStatement) : (s.thenStatement as ts.ReturnStatement);
        if (then) for (const inner of then.statements) if (!ts.isReturnStatement(inner)) script.push(...this.statement(inner, refs));
        returns.push({ condition: this.expr(s.expression), node: ret?.expression ?? ts.factory.createNull() });
      } else script.push(...this.statement(s, refs));
    }
    if (returns.length === 1) template = this.childExpression(returns[0].node, [], true);
    else {
      const negated: string[] = [];
      let first = true;
      for (const r of returns) {
        if (r.condition && isNull(r.node)) {
          if (first) negated.push(`!(${r.condition})`);
          else template += `<template ${this.attr("v-else-if", r.condition)}></template>`;
          continue;
        }
        const conditions = [...(first ? negated : []), ...(r.condition ? [r.condition] : [])].join(" && ");
        const dir = first ? (conditions ? [this.attr("v-if", conditions)] : []) : r.condition ? [this.attr("v-else-if", r.condition)] : ["v-else"];
        template += this.childExpression(r.node, dir, true);
        first = false;
      }
    }
    script.push(...this.lifted);

    const head: string[] = [];
    const declared = props();
    if (declared) head.push(declared);
    if (emits) head.push(emits);
    if (this.attrsAt === "inner") head.unshift("defineOptions({ inheritAttrs: false });");
    if (this.usesSlots) {
      this.use("vue", "useSlots");
      head.push("const slots = useSlots();");
    }
    const own = this.keepsRest() ? moduleText : "";
    const code = [this.printImports(), own, component.doc, head.join("\n"), script.join("\n")].filter((part) => part.trim()).join("\n\n");
    return `<script setup lang="ts">\n${code}\n</script>\n\n<template>\n${template}\n</template>\n`.replace(/--radix-/g, "--reka-");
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

  /** `useRef`s used as a `ref`, or given to a hook that measures the element. */
  elementRefs(component: ComponentInfo): Set<ts.Symbol> {
    const out = new Set<ts.Symbol>();
    const visit = (node: ts.Node) => {
      if (ts.isJsxAttribute(node) && node.name.getText() === "ref" && node.initializer && ts.isJsxExpression(node.initializer) && node.initializer.expression) {
        const e = unwrap(node.initializer.expression);
        if (ts.isIdentifier(e)) out.add(this.symbol(e)!);
      }
      if (ts.isCallExpression(node)) for (const a of node.arguments) if (ts.isIdentifier(a) && /RefObject/.test(this.printType(checker().getTypeAtLocation(a)))) out.add(this.symbol(a)!);
      ts.forEachChild(node, visit);
    };
    visit(component.node);
    return out;
  }

  /** How a callback prop is used: only called → an event; tested or passed on → a prop, so the component can see it. */
  onlyCalled(symbol: ts.Symbol, root: ts.Node): boolean {
    let ok = true;
    const visit = (node: ts.Node) => {
      if (ts.isIdentifier(node) && this.symbol(node) === symbol && !ts.isBindingElement(node.parent)) {
        const parent = node.parent;
        const called = ts.isCallExpression(parent) && parent.expression === node;
        const handler = ts.isJsxExpression(parent) && ts.isJsxAttribute(parent.parent) && /^on[A-Z]/.test(parent.parent.name.getText()) && /^[a-z]/.test((parent.parent.parent.parent as ts.JsxOpeningElement).tagName.getText());
        const controlled = ts.isCallExpression(parent) && parent.expression !== node && this.text(parent.expression) === "useControlled";
        if (!called && !handler && !controlled) ok = false;
        if (called) {
          const p = parent.parent;
          const statement = ts.isExpressionStatement(p) || (ts.isArrowFunction(p) && p.body === parent) || ts.isConditionalExpression(p) || ts.isParenthesizedExpression(p) || ts.isBinaryExpression(p);
          if (!statement) ok = false;
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(root);
    return ok;
  }

  ownProps(component: ComponentInfo) {
    const props = component.propsType?.getProperties() ?? [];
    return props.filter((p) => {
      const file = p.declarations?.[0]?.getSourceFile().fileName ?? "";
      return file.startsWith(join(ROOT, "src")) || component.params.some((x) => x.prop === p.name);
    });
  }
  hasProp(component: ComponentInfo, name: string) {
    return Boolean(component.propsType?.getProperty(name));
  }

  props(component: ComponentInfo): { props: () => string; emits: string } {
    const fields: string[] = [];
    const destructure: string[] = [];
    /** Props of the element or component that takes `...props`: only for the types, they arrive as attributes. */
    const inherited: string[] = [];
    const emits: string[] = [];
    if (component.rest) this.bindings.set(component.rest, { kind: "rest" });
    this.restReads = new Set();
    const findReads = (node: ts.Node) => {
      if (ts.isPropertyAccessExpression(node) && ts.isIdentifier(node.expression) && this.symbol(node.expression) === component.rest) this.restReads.add(node.name.text);
      ts.forEachChild(node, findReads);
    };
    if (component.rest) findReads(component.node);
    if (component.whole) this.bindings.set(component.whole, { kind: "whole" });
    for (const p of this.ownProps(component)) {
      const decl = p.declarations?.[0];
      const param = component.params.find((x) => x.prop === p.name);
      const local = param?.local ?? p.name;
      const own = decl?.getSourceFile().fileName.startsWith(join(ROOT, "src"));
      const node = decl && ts.isPropertySignature(decl) && own ? decl.type : undefined;
      const declared = node ? node.getText() : "";
      const doc = decl && own && decl.getSourceFile() ? docOf(decl, decl.getSourceFile()) : "";
      const optional = Boolean(p.flags & ts.SymbolFlags.Optional) ? "?" : "";
      const type = checker().getTypeOfSymbolAtLocation(p, component.node);
      if (p.name === "ref") continue;
      if (p.name === "children") {
        if (param) this.bindings.set(param.symbol, { kind: "children" });
        continue;
      }
      if (p.name === "className") {
        if (param) {
          this.bindings.set(param.symbol, { kind: "prop" });
          this.use("vue", "type HTMLAttributes");
          fields.push(`class?: HTMLAttributes["class"];`);
          destructure.push(`class: ${local}`);
        }
        continue;
      }
      if (p.name === "asChild" && param) {
        this.bindings.set(param.symbol, { kind: "prop" });
        fields.push(`${lineOf(doc)}asChild?: boolean;`);
        destructure.push("asChild = false");
        continue;
      }
      if (/^on[A-Z]/.test(p.name)) {
        if (!param && !own) continue;
        const native = !own;
        const signature = type.getNonNullableType().getCallSignatures()[0];
        const event = native ? p.name.slice(2).toLowerCase() : eventName(p.name, (n) => this.hasProp(component, n));
        const params = signature?.getParameters().map((x) => `${x.name}: ${this.eventOf(this.paramType(x, component.node, node))}`) ?? [];
        if (param && !native && this.onlyCalled(param.symbol, component.node)) {
          this.bindings.set(param.symbol, { kind: "emit", event, count: params.length });
          emits.push(`${lineOf(doc)}${/^\w+$/.test(event) ? event : `"${event}"`}: [${params.join(", ")}];`);
        } else {
          if (param) this.bindings.set(param.symbol, { kind: "callback" });
          const key = `on${event[0].toUpperCase()}${event.slice(1)}`;
          const result = signature ? this.printType(signature.getReturnType()) : "void";
          fields.push(`${lineOf(doc)}${/^\w+$/.test(key) ? key : `"${key}"`}${optional || (native ? "?" : "")}: (${params.join(", ")}) => ${result};`);
          if (param) destructure.push(key === local ? local : `${/^\w+$/.test(key) ? key : `"${key}"`}: ${local}`);
        }
        continue;
      }
      if (declared && isNodeType(declared)) {
        if (param) this.bindings.set(param.symbol, { kind: "node", name: p.name });
        fields.push(`${lineOf(doc)}${/^\w+$/.test(p.name) ? p.name : `"${p.name}"`}?: string;`);
        if (param) destructure.push(p.name);
        continue;
      }
      const name = ["value", "checked", "pressed"].includes(p.name) && component.propsType && hasChange(component.propsType, p.name) ? "modelValue" : p.name;
      if (param) this.bindings.set(param.symbol, { kind: "prop" });
      const text = node ? this.in("script", () => this.gen(node)) : this.printType(type).replace(/ \| (null|undefined)\b/g, "");
      if (node) this.trackTypes(node);
      const boolean = /\bboolean\b/.test(text) && optional;
      const attr = own ? name : (HTML_ATTRS[name] ?? name);
      const key = /^\w+$/.test(attr) ? attr : `"${attr}"`;
      fields.push(`${lineOf(doc)}${key}${optional}: ${text};`);
      if (param) {
        const init = param.initializer ? ` = ${this.gen(param.initializer)}` : boolean && /value|checked|pressed|open|selected/i.test(name) ? " = undefined" : "";
        destructure.push(`${key === local ? local : `${key}: ${local}`}${init}`);
      } else if (this.restReads.has(p.name)) destructure.push(attr);
      else if (own && component.rest) inherited.push(fields.pop()!);
    }
    return {
      props: () => {
        const base: string[] = [];
        const target = component.rest && this.restTarget;
        if (target && (target.host || target.name === "Primitive")) {
          const html = HTML_TYPES[target.host ? target.name : "button"] ?? (SVG_TAGS.has(target.name) ? "SVGAttributes" : "HTMLAttributes");
          this.use("vue", `type ${html}`);
          const keys = htmlKeys(html);
          const clash = [...fields, ...inherited].map((f) => f.replace(/\/\*\*[\s\S]*?\*\//g, "").match(/^\s*"?([\w:-]+)"?\??:/)?.[1] ?? "").filter((k) => k !== "class" && keys.has(k));
          base.push(clash.length ? `Omit<${html}, ${clash.map((k) => `"${k}"`).join(" | ")}>` : html);
        } else if (target && this.imports.get("reka-ui")?.has(target.name)) {
          this.use("reka-ui", `type ${target.name}Props`);
          base.push(`${target.name}Props`);
        }
        const extra = inherited.length ? `/** Passed on as they are. */\ninterface Inherited {\n${inherited.join("\n")}\n}\n` : "";
        if (inherited.length) base.push("Inherited");
        if (!fields.length && !base.length) return "";
        const type = base.length ? "Props" : `{\n${fields.join("\n")} }`;
        const declared = base.length ? `${extra}interface Props extends ${base.map((b) => `/* @vue-ignore */ ${b}`).join(", ")} {\n${fields.join("\n")}\n}\n` : "";
        return declared + (destructure.length ? `const { ${destructure.join(", ")} } = defineProps<${type}>();` : `defineProps<${type}>();`);
      },
      emits: emits.length ? `const emit = defineEmits<{\n${emits.join("\n")} }>();` : "",
    };
  }
  /** Types of props that come from another file (`FieldSize` of `input-utils`). */
  trackTypes(node: ts.Node) {
    const file = node.getSourceFile();
    if (file === this.module.source) return;
    const visit = (n: ts.Node) => {
      if (ts.isTypeReferenceNode(n) && ts.isIdentifier(n.typeName)) {
        const s = checker().getSymbolAtLocation(n.typeName);
        const d = s?.declarations?.[0];
        if (d && d.getSourceFile() === file && !ts.isImportSpecifier(d)) this.use(`../${basename(file.fileName).replace(/\.tsx?$/, "")}`, `type ${n.typeName.text}`);
      }
      ts.forEachChild(n, visit);
    };
    visit(node);
  }
  paramType(symbol: ts.Symbol, at: ts.Node, declared?: ts.TypeNode): string {
    const fn = declared && ts.isFunctionTypeNode(declared) ? declared.parameters.find((p) => p.name.getText() === symbol.name) : undefined;
    if (fn?.type) {
      this.trackTypes(fn.type);
      return this.in("script", () => this.gen(fn.type!));
    }
    return this.printType(checker().getTypeOfSymbolAtLocation(symbol, at));
  }
  eventOf(type: string) {
    const react = type.match(/^(\w*Event)</);
    return react ? (["ChangeEvent", "FormEvent", "SyntheticEvent"].includes(react[1]) ? "Event" : react[1]) : type;
  }

  lead(node: ts.Node): string {
    const src = node.getSourceFile().text;
    return (ts.getLeadingCommentRanges(src, node.getFullStart()) ?? []).map((r) => src.slice(r.pos, r.end)).join("\n");
  }
  typeArg(call: ts.CallExpression) {
    return call.typeArguments?.length ? `<${call.typeArguments.map((t) => this.gen(t)).join(", ")}>` : "";
  }

  statement(s: ts.Statement, refs: Set<ts.Symbol>): string[] {
    const lead = this.lead(s);
    const gap = /\n\s*\n/.test(s.getSourceFile().text.slice(s.getFullStart(), s.getStart())) ? "\n" : "";
    const withLead = (text: string) => (text ? [gap + (lead ? `${lead}\n${text}` : text)] : []);
    if (ts.isVariableStatement(s)) return s.declarationList.declarations.flatMap((d, i) => {
      const text = this.declaration(d, refs, s);
      return text ? (i === 0 ? withLead(text) : [text]) : [];
    });
    if (ts.isExpressionStatement(s) && ts.isCallExpression(s.expression)) {
      const name = this.text(s.expression.expression);
      if (name === "useEffect" || name === "useLayoutEffect") return withLead(this.effect(s.expression));
      if (/^use[A-Z]/.test(name)) return withLead(this.hook(s.expression) + ";");
    }
    if (ts.isFunctionDeclaration(s)) {
      if (this.isReactive(s.body!)) this.reactiveFns.add(checker().getSymbolAtLocation(s.name!)!);
      return withLead(this.children(s));
    }
    return withLead(`${this.todoMark("statement while rendering")}\n${this.gen(s)}`);
  }

  effect(call: ts.CallExpression): string {
    const fn = unwrap(call.arguments[0]) as ts.ArrowFunction;
    if (ts.isIdentifier(fn)) {
      this.use("vue", "watchPostEffect");
      return `watchPostEffect(${this.gen(fn)});`;
    }
    const deps = call.arguments[1] && ts.isArrayLiteralExpression(call.arguments[1]) ? call.arguments[1].elements.length : -1;
    if (!ts.isBlock(fn.body)) {
      if (deps === 0) {
        const value = unwrap(fn.body);
        this.use("vue", "onBeforeUnmount");
        return ts.isArrowFunction(value) || ts.isIdentifier(value) ? `onBeforeUnmount(${this.gen(value)});` : `${this.todoMark("effect")} ${this.gen(fn)}`;
      }
      this.use("vue", "watchPostEffect");
      return `watchPostEffect(() => { ${this.gen(fn.body)}; });`;
    }
    let cleans = false;
    const src = fn.getSourceFile().text;
    // `return () => …` → `onCleanup(() => …)`
    const print = (node: ts.Node): string => {
      if (ts.isReturnStatement(node) && node.expression) {
        cleans = true;
        const last = node.parent === fn.body && (fn.body as ts.Block).statements.at(-1) === node;
        return `onCleanup(${this.gen(node.expression)});${last ? "" : " return;"}`;
      }
      if (ts.isBlock(node) || ts.isIfStatement(node)) {
        let out = "";
        let pos = node.getStart();
        ts.forEachChild(node, (c) => {
          out += src.slice(pos, c.getStart()) + (ts.isStatement(c) ? print(c) : this.gen(c));
          pos = c.getEnd();
        });
        return out + src.slice(pos, node.getEnd());
      }
      return this.gen(node);
    };
    const body = print(fn.body);
    if (deps === 0 && !cleans) {
      this.use("vue", "onMounted");
      return `onMounted(() => ${body});`;
    }
    this.use("vue", "watchPostEffect");
    return `watchPostEffect((${cleans ? "onCleanup" : ""}) => ${body});`;
  }

  hook(call: ts.CallExpression): string {
    const args = call.arguments.map((a) => {
      const e = unwrap(a);
      if (ts.isIdentifier(e) && this.binding(e)?.kind === "elementRef") return e.text;
      if (ts.isArrowFunction(e)) return this.gen(e);
      if (ts.isIdentifier(e) && this.binding(e)?.kind === "ref") return e.text;
      return this.isReactive(a) ? `() => ${ts.isObjectLiteralExpression(e) ? `(${this.gen(a)})` : this.gen(a)}` : this.gen(a);
    });
    return `${this.gen(call.expression)}${this.typeArg(call)}(${args.join(", ")})`;
  }

  declaration(d: ts.VariableDeclaration, refs: Set<ts.Symbol>, statement: ts.VariableStatement): string {
    const init = d.initializer;
    const names = ts.isIdentifier(d.name) ? [d.name] : [];
    const symbol = names[0] && checker().getSymbolAtLocation(names[0]);
    const isLet = !(statement.declarationList.flags & ts.NodeFlags.Const);
    if (!init) return `${this.todoMark("let")}\nlet ${this.children(d)};`;
    const value = unwrap(init);
    const annotated = d.type ? `<${this.gen(d.type)}>` : "";
    if (ts.isCallExpression(value) && ts.isIdentifier(value.expression)) {
      const fn = value.expression.text;
      const elements = ts.isArrayBindingPattern(d.name) ? d.name.elements.map((e) => (ts.isBindingElement(e) ? (e.name as ts.Identifier) : null)) : [];
      const pair = (state?: string) => {
        const [get, set] = elements;
        const name = state ?? get?.text ?? "state";
        if (get) this.bindings.set(checker().getSymbolAtLocation(get)!, { kind: "ref" });
        if (set) this.bindings.set(checker().getSymbolAtLocation(set)!, { kind: "setter", state: name });
        return name;
      };
      if (fn === "useState") {
        const arg = value.arguments[0] && unwrap(value.arguments[0]);
        const start = !arg ? "" : ts.isArrowFunction(arg) ? (ts.isBlock(arg.body) ? `(${this.gen(arg)})()` : this.gen(arg.body)) : this.gen(arg);
        const type = elements[0] ? checker().getTypeAtLocation(elements[0]) : undefined;
        const simple = !type || /^(string|number|boolean|"[^"]*"|undefined|null|true|false| \| )+$/.test(this.printType(type));
        const kind = simple ? "ref" : "shallowRef";
        this.use("vue", kind);
        const typed = this.typeArg(value) || (/^"/.test(this.printType(type!)) ? `<${this.printType(type!)}>` : "");
        return `const ${pair()} = ${kind}${typed}(${start});`;
      }
      if (fn === "useControlled") {
        const [prop, start, onChange] = value.arguments;
        this.track(value.expression);
        const b = onChange && ts.isIdentifier(onChange) ? this.binding(onChange) : undefined;
        const send = b?.kind === "emit" ? `, (next) => emit("${b.event}", next)` : onChange ? `, ${ts.isArrowFunction(onChange) ? this.gen(onChange) : `(next) => ${this.text(onChange)}?.(next)`}` : "";
        if (b?.kind === "emit") this.usesEmit = true;
        return `const ${pair()} = useControlled${this.typeArg(value)}(() => ${this.gen(prop)}, ${this.gen(start)}${send});`;
      }
      if (fn === "useRef" && symbol) {
        if (refs.has(symbol)) {
          this.bindings.set(symbol, { kind: "elementRef" });
          this.use("vue", "useTemplateRef");
          return `const ${names[0].text} = useTemplateRef${this.typeArg(value)}("${names[0].text}");`;
        }
        this.bindings.set(symbol, { kind: "variable" });
        const type = value.typeArguments?.[0] ? `: ${this.gen(value.typeArguments[0])}` : "";
        const start = value.arguments[0] ? this.gen(value.arguments[0]) : "undefined";
        return start === "undefined" ? `let ${names[0].text}${type || ": unknown"}${/undefined/.test(type) ? "" : " | undefined"};` : `let ${names[0].text}${type} = ${start};`;
      }
      if (fn === "useId" && symbol) {
        this.use("vue", "useId");
        return `const ${names[0].text} = useId();`;
      }
      if (fn === "useMemo" && symbol) {
        const arg = unwrap(value.arguments[0]);
        this.bindings.set(symbol, { kind: "ref" });
        this.use("vue", "computed");
        return `const ${names[0].text} = computed${this.typeArg(value) || annotated}(${this.gen(arg)});`;
      }
      if (fn === "useCallback" && symbol) {
        if (this.isReactive(value.arguments[0])) this.reactiveFns.add(symbol);
        return `const ${names[0].text} = ${this.gen(value.arguments[0])};`;
      }
      if (fn === "useContext" || fn === "use") {
        const context = value.arguments[0] as ts.Identifier;
        this.track(context);
        this.use("vue", "inject");
        this.use("vue", "ref");
        const code = `inject(${context.text}, ref(${this.contexts.get(context.text) ?? "null"}))`;
        if (symbol) {
          this.bindings.set(symbol, { kind: "ref" });
          return `const ${names[0].text} = ${code};`;
        }
        return this.pattern(d, "context", code, true);
      }
      if (/^use[A-Z]/.test(fn)) {
        const code = this.hook(value);
        if (symbol) {
          const type = checker().getTypeAtLocation(names[0]);
          if (!type.getCallSignatures().length) this.bindings.set(symbol, { kind: "ref" });
          return `const ${names[0].text} = ${code};`;
        }
        return this.pattern(d, lowerFirst(fn.slice(3)), code, /useField|useMedia/.test(fn));
      }
    }
    if (symbol && ts.isConditionalExpression(value) && /Slot\.Root/.test(this.text(value.whenTrue))) {
      this.bindings.set(symbol, { kind: "primitive", tag: (unwrap(value.whenFalse) as ts.StringLiteral).text });
      return "";
    }
    if (symbol && ts.isArrowFunction(value)) {
      if (this.returnsJsx(value)) {
        this.bindings.set(symbol, { kind: "render", node: value });
        return "";
      }
      if (this.isReactive(value)) this.reactiveFns.add(symbol);
      return `const ${names[0].text}${d.type ? `: ${this.gen(d.type)}` : ""} = ${this.gen(value)};`;
    }
    if (symbol && hasJsx(value) && this.isNodeExpression(value)) {
      this.bindings.set(symbol, { kind: "jsx", node: value });
      return "";
    }
    const code = this.gen(init);
    const reactive = this.isReactive(init);
    if (symbol) {
      if (!reactive || isLet) return `${isLet ? this.todoMark("let") + "\nlet" : "const"} ${names[0].text}${d.type ? `: ${this.gen(d.type)}` : ""} = ${code};`;
      this.bindings.set(symbol, { kind: "ref" });
      this.use("vue", "computed");
      return `const ${names[0].text} = computed${annotated}(() => ${/^\{/.test(code) ? `(${code})` : code});`;
    }
    if (!reactive) return `const ${this.children(d)};`;
    this.use("vue", "computed");
    return this.pattern(d, "", `computed(() => ${/^\{/.test(code) ? `(${code})` : code})`, true);
  }
  returnsJsx(fn: ts.ArrowFunction): boolean {
    if (!ts.isBlock(fn.body)) return this.isNodeExpression(fn.body);
    return fn.body.statements.some((s) => ts.isReturnStatement(s) && s.expression && this.isNodeExpression(s.expression));
  }
  /** `const { a, b } = …` of a reactive value: kept whole, so `a` stays up to date. */
  pattern(d: ts.VariableDeclaration, wanted: string, code: string, isRef: boolean): string {
    const pattern = d.name as ts.BindingPattern;
    const all = [...pattern.elements].filter((el) => ts.isBindingElement(el)).map((el) => this.text(el.name));
    const name = wanted || (all.length === 1 ? `${all[0]}State` : lowerFirst(all.slice(0, 2).map(pascal).join("")));
    pattern.elements.forEach((el, i) => {
      if (!ts.isBindingElement(el)) return;
      const symbol = checker().getSymbolAtLocation(el.name);
      if (!symbol) return void this.todoMark(`pattern ${this.text(el)}`);
      if (el.initializer) this.todoMark(`default in a pattern: ${this.text(el)}`);
      const key = this.text(el.propertyName ?? el.name);
      if (ts.isArrayBindingPattern(pattern)) this.bindings.set(symbol, { kind: "member", of: name, ref: true, name: String(i) });
      else {
        const callable = checker().getTypeAtLocation(el.name).getCallSignatures().length > 0;
        this.bindings.set(symbol, isRef ? { kind: "member", of: name, ref: true, name: key } : callable ? { kind: "member", of: name, ref: false, name: key } : { kind: "text", text: `${name}.${key}.value` });
      }
    });
    return `const ${name} = ${code};`;
  }

  // ---------------------------------------------------------------- the rest of the module

  moduleStatements(): { text: string; names: string[]; types: string[]; aliases: string[] } {
    this.target = "module";
    this.component = undefined;
    this.imports = new Map();
    this.mode = "script";
    const parts: string[] = [];
    const names: string[] = [];
    const types: string[] = [];
    const aliases: string[] = [];
    const propsTypes = new Set(this.module.components.map((c) => (c.propsTypeNode ? this.text(c.propsTypeNode) : "")));
    for (const s of this.module.rest) {
      if (this.isDemo && ts.isExportDeclaration(s)) continue;
      const doc = this.lead(s);
      const exported = isExported(s);
      if (ts.isVariableStatement(s)) {
        const [d] = s.declarationList.declarations;
        const name = this.text(d.name);
        const init = d.initializer && unwrap(d.initializer);
        if (init && ts.isPropertyAccessExpression(init)) {
          const radix = this.radix(init);
          if (radix) {
            this.imports.delete("reka-ui");
            this.aliases.set(name, radix);
            aliases.push(radix === name ? name : `${radix} as ${name}`);
            continue;
          }
        }
        if (init && ts.isCallExpression(init) && this.text(init.expression) === "createContext") {
          this.contexts.set(name, init.arguments[0] ? this.gen(init.arguments[0]) : "undefined");
          this.use("vue", "type InjectionKey");
          this.use("vue", "type Ref");
          const type = init.typeArguments?.[0] ? this.gen(init.typeArguments[0]) : this.printType(checker().getTypeAtLocation(init.arguments[0]));
          parts.push(`${doc}\n${this.keepsRest() ? "" : "export "}const ${name}: InjectionKey<Readonly<Ref<${type}>>> = Symbol("${name}");`);
          continue;
        }
        if (exported) names.push(name);
      } else if (ts.isFunctionDeclaration(s) && exported) names.push(s.name!.text);
      else if ((ts.isTypeAliasDeclaration(s) || ts.isInterfaceDeclaration(s)) && propsTypes.has(s.name.text)) continue;
      else if ((ts.isTypeAliasDeclaration(s) || ts.isInterfaceDeclaration(s)) && exported) types.push(s.name.text);
      const text = this.children(s);
      parts.push(`${doc}\n${exported ? (this.keepsRest() ? text.replace(/^export /, "") : text) : this.keepsRest() ? text : `export ${text}`}`);
    }
    return { text: parts.join("\n\n"), names, types, aliases };
  }
}

/** Elements go on their own lines, as in the source: Vue drops white space with a line break between two elements. */
const joinTags = (before: string, next: string) => before + (/>\s*$/.test(before) && /^\s*</.test(next) ? "\n" : "") + next;
const padTags = (inside: string) => (/^\s*</.test(inside) ? "\n" : "") + inside + (/>\s*$/.test(inside) ? "\n" : "");
const escapeText = (text: string) => text.replace(/\{\{/g, "{{ '{{' }}");
const HTML_TYPES: Record<string, string> = {
  button: "ButtonHTMLAttributes",
  input: "InputHTMLAttributes",
  a: "AnchorHTMLAttributes",
  textarea: "TextareaHTMLAttributes",
  img: "ImgHTMLAttributes",
  form: "FormHTMLAttributes",
  iframe: "IframeHTMLAttributes",
  canvas: "CanvasHTMLAttributes",
};
const SVG_TAGS = new Set(["svg", "g", "path", "circle", "rect", "line"]);
const keysOf = new Map<string, Set<string>>();
/** The attributes in one of Vue's types, `HTMLAttributes` and its parents included. */
function htmlKeys(type: string) {
  const known = keysOf.get(type);
  if (known) return known;
  const source = readFileSync(join(ROOT, "node_modules/@vue/runtime-dom/dist/runtime-dom.d.ts"), "utf8");
  const keys = new Set<string>();
  const add = (name: string) => {
    const at = source.match(new RegExp(`interface ${name}(?:<[^{]*>)?(?: extends ([^{]*))? \\{([\\s\\S]*?)\\n\\}`));
    if (!at) return;
    for (const m of at[2].matchAll(/^\s*"?([\w-]+)"?\??:/gm)) keys.add(m[1]);
    for (const parent of (at[1] ?? "").split(",")) if (parent.trim()) add(parent.trim().replace(/<.*/, ""));
  };
  add(type);
  if (/onClick/.test(source)) for (const m of source.matchAll(/^\s*(on[A-Z]\w+): \w*Event/gm)) keys.add(m[1]);
  keysOf.set(type, keys);
  return keys;
}
const lineOf = (doc: string) => (doc ? `${doc}\n` : "");
const hasReturn = (s: ts.Statement): boolean => ts.isReturnStatement(s) || (ts.isBlock(s) && s.statements.some(ts.isReturnStatement));
const hasChange = (type: ts.Type, name: string) => Boolean(type.getProperty(`on${name[0].toUpperCase()}${name.slice(1)}Change`));
const modelName = (prop: string) => (["value", "checked", "pressed"].includes(prop) ? "modelValue" : prop);
/** `onValueChange` → `update:modelValue`, `onOpenChange` → `update:open`, `onSend` → `send`. */
function eventName(name: string, hasProp: (prop: string) => boolean) {
  const change = name.match(/^on(\w+)Change$/);
  if (change) {
    const prop = lowerFirst(change[1]);
    if (hasProp(prop)) return `update:${modelName(prop)}`;
  }
  return lowerFirst(name.slice(2));
}

/** `ignore` reads best, but it may add a space inside an inline element: then the file is printed the strict way. */
async function pretty(text: string, file: string) {
  const loose = await format(text, { filepath: file, printWidth: 140, htmlWhitespaceSensitivity: "ignore", vueIndentScriptAndStyle: false });
  if (!file.endsWith(".vue") || sameText(text, loose)) return loose;
  return format(text, { filepath: file, printWidth: 140 });
}

async function write(file: string, text: string, overwrite: boolean) {
  if (existsSync(file) && !overwrite) return;
  mkdirSync(dirname(file), { recursive: true });
  let out = text;
  try {
    out = await pretty(text, file);
  } catch (error) {
    console.log(`  not formatted ${file.replace(OUT, "")}: ${(error as Error).message.split("\n")[0]}`);
  }
  writeFileSync(file, out);
}

type Kind = "ui" | "blocks" | "demos" | "examples";
const SOURCES: Record<Kind, string> = { ui: UI, blocks: BLOCKS, demos: DEMOS, examples: EXAMPLES };

async function port(kind: Kind, name: string, overwrite: boolean) {
  const dir = SOURCES[kind];
  const file = [".tsx", ".ts"].map((ext) => join(dir, name + ext)).find(existsSync)!;
  const source = readModule(file);
  const printer = new Printer(source, kind !== "ui", kind === "demos");
  const rest = printer.moduleStatements();
  const moduleImports = printer.printImports();
  const keep = printer.keepsRest();
  if (kind === "examples") {
    const left = placeholders(name).join("|");
    let text = printer.print(source.components[0], "");
    // Nothing is told about the names that the reader brings, and an example needs no types of its own.
    if (left) text = text.replace(new RegExp(`^(?:declare )?const (?:${left})(?:: any)? ?(?:=.*)?;\\n`, "gm"), "");
    // Vue's own imports that only the names left out needed.
    text = text.replace(/^import \{ ([^}]*) \} from "vue";\n/m, (_, names: string) => {
      const used = names.split(", ").filter((n) => text.split(n.replace("type ", "")).length > 2);
      return used.length ? `import { ${used.join(", ")} } from "vue";\n` : "";
    });
    await write(join(OUT, "../examples", `${name}.vue`), text.replace(/^\/\/ placeholders:.*\n/gm, ""), overwrite);
    return printer.todo;
  }
  const folder = kind === "ui" ? join(OUT, "ui", name) : kind === "blocks" ? join(OUT, "blocks") : join(OUT, "../playground/demos");
  const blockImports = new Map(printer.imports);
  for (const c of source.components) {
    let text = printer.print(c, rest.text);
    if (keep) {
      // The source's own imports belong in the same file.
      for (const [from, specs] of blockImports) for (const s of specs) printer.use(from, s);
      text = text.replace(/(<script setup lang="ts">\n)(?:import [\s\S]*?;\n)*/, `$1${printer.printImports()}\n`);
    }
    await write(join(folder, `${c.name}.vue`), text, overwrite);
  }
  const hasModule = !keep && rest.text.trim();
  if (hasModule) await write(join(folder, `${name}.ts`), `${moduleImports}\n\n${rest.text}\n`.replace(/--radix-/g, "--reka-"), overwrite);
  if (kind === "ui") {
    const lines = [
      ...(rest.aliases.length ? [`export { ${rest.aliases.join(", ")} } from "reka-ui";`] : []),
      ...source.components.filter((c) => c.exported).map((c) => `export { default as ${c.name} } from "./${c.name}.vue";`),
      ...(rest.names.length ? [`export { ${rest.names.join(", ")} } from "./${name}";`] : []),
      ...(rest.types.length ? [`export type { ${rest.types.join(", ")} } from "./${name}";`] : []),
    ];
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
      const todo = await port(kind, name, overwrite);
      open += todo.length;
      if (todo.length) console.log(`${kind}/${name}: ${todo.length} to finish\n  ${todo.map((t) => t.split("\n")[0]).join("\n  ")}`);
    } catch (error) {
      console.log(`${kind}/${name}: FAILED ${(error as Error).stack?.split("\n").slice(0, 4).join("\n")}`);
    }
  }
  console.log(`${items.length} ported, ${open} places to finish by hand`);
}

void main();

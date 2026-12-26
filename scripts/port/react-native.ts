/**
 * Ports React blocks to React Native, as a first draft that is then finished by hand:
 *
 *   npx tsx scripts/port/react-native.ts cart sign-in    (or nothing, for all blocks that are not there yet)
 *
 * Class names become the layout props of `Box` and the look of `Text`, which also gets what it inherits on the web.
 * What it could not translate is marked with `TODO(port)`. Existing files are kept unless `--overwrite` is given. The
 * rules are in `packages/react-native/CONTRIBUTING.md`.
 */
import ts from "typescript";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { format } from "prettier";
import { BLOCKS, EXAMPLES, ROOT, getProgram, hasJsx, listSources, readModule } from "./react";
import { kebab, lowerFirst, pascal } from "./names";

const OUT = join(ROOT, "packages/react-native/src/blocks");
/** Only for a wide screen, or for a website. */
const LEFT_OUT = new Set(
  (
    "api-keys workflow-builder csv-import expandable-table roles-permissions saved-views column-chooser editable-sheet audit-log project-timeline " +
    "document-review cohort-retention invoice-table command-palette " +
    "site-header site-footer call-to-action integrations blog-list changelog contact newsletter about-team cookie-consent waitlist numbers-section " +
    "plan-comparison logo-wall testimonials bento-features app-download animated-hero hero feature-grid"
  ).split(" "),
);

type Props = Record<string, string>;
type Style = { props: Props; style: Props; text: Props; hidden?: boolean; row?: boolean; todo: string[] };
type Ctx = {
  /** The look that text inherits. */
  text: Props;
  /** Inside a Text, or inside a component that turns strings into Text itself. */
  raw: boolean;
  row: boolean;
  /** `align` of the parent. */
  align?: string;
  submit?: string;
};

const checker = () => getProgram().getTypeChecker();
const camel = (name: string) => name.replace(/-(\w)/g, (_, c: string) => c.toUpperCase());
const VARIANTS = new Set("h1 h2 h3 h4 h5 h6 body body-lg small caption caption-sm code".split(" "));
const ICON = /Icon$/;
/** Components whose children are laid out as they are, so strings need a Text. */
const HOLDERS = /^(Card(Content|Header|Footer)?|(Sheet|Dialog|AlertDialog|Popover)(Content|Header|Footer)|TabsContent|Tabs|Field|EmptyState|Toast(Body)?|BlurFade|Alert|AlertActions|AccordionContent|AccordionItem|CollapsibleContent|Collapsible|Conversation|ArtifactPanel|SwipeRow)$/;

const FIELD = /(Input|Textarea)$/;

const quote = (s: string) => JSON.stringify(s);

/** One class name. */
function readClass(name: string, out: Style) {
  const set = (key: string, value: string) => void (out.props[key] = value);
  let m: RegExpMatchArray | null;
  if (name === "hidden") return void (out.hidden = true);
  if (/[:@]/.test(name)) return;
  if (name === "flex" || name === "inline-flex") return void (out.row = true);
  if (name === "flex-col") return void (out.row = false);
  if (name === "flex-wrap") return set("wrap", "true");
  if (name === "flex-1" || name === "grow") return set("flex", "true");
  if (name === "min-w-0") return set("shrink", "true");
  if (name === "shrink-0") return set("shrink", "false");
  if ((m = name.match(/^items-(\w+)$/))) return set("align", quote(m[1]));
  if ((m = name.match(/^self-(\w+)$/))) return set("self", quote(m[1]));
  if ((m = name.match(/^justify-(\w+)$/))) return set("justify", quote(m[1]));
  if ((m = name.match(/^gap-(x-|y-)?([\d.]+)$/))) return set(`gap${(m[1] ?? "")[0]?.toUpperCase() ?? ""}`, m[2]);
  if ((m = name.match(/^(-?)([pm][xytblr]?)-([\d.]+)$/))) return set(m[2], m[1] + m[3]);
  if (name === "mx-auto") return set("self", '"center"');
  if ((m = name.match(/^(m[tblr])-auto$/))) return void (out.style[{ mt: "marginTop", mb: "marginBottom", ml: "marginStart", mr: "marginEnd" }[m[1]]!] = '"auto"');
  if ((m = name.match(/^size-([\d.]+)$/))) return set("size", String(+m[1] * 4));
  if (name === "size-full") return set("w", '"100%"'), set("h", '"100%"');
  if ((m = name.match(/^(w|h)-([\d.]+)$/))) return set(m[1], String(+m[2] * 4));
  if ((m = name.match(/^(w|h)-(\d+)\/(\d+)$/))) return set(m[1], quote(`${+((+m[2] / +m[3]) * 100).toFixed(2)}%`));
  if ((m = name.match(/^(w|h)-full$/))) return set(m[1], '"100%"');
  if ((m = name.match(/^(min|max)-(w|h)-([\d.]+)$/))) return set(m[1] + m[2].toUpperCase(), String(+m[3] * 4));
  if ((m = name.match(/^grid-cols-(\d+)$/))) return set("cols", m[1]);
  if (name === "rounded-lg") return set("radius", '"card"');
  if ((m = name.match(/^rounded-(\w+)$/))) return set("radius", quote(m[1]));
  if (name === "border") return set("border", out.props.border ?? "true");
  if (name === "border-t" || name === "border-b" || name === "border-y") {
    if (name !== "border-b") set("borderTop", "true");
    if (name !== "border-t") set("borderBottom", "true");
    return;
  }
  if ((m = name.match(/^border-([a-z][a-z-]+)$/)) && m[1] !== "line") return set("border", quote(camel(m[1])));
  if (name === "divide-y") return set("divide", "true");
  if ((m = name.match(/^bg-([a-z][a-z-]*)$/))) return set("bg", quote(camel(m[1])));
  if (name === "overflow-hidden") return void (out.style.overflow = '"hidden"');
  if (name === "absolute") return void (out.style.position = '"absolute"');
  if ((m = name.match(/^(-?)(top|bottom|left|right|inset)-([\d.]+)$/))) return void (out.style[m[2]] = `${m[1]}${+m[3] * 4}`);
  if ((m = name.match(/^aspect-(\d+)\/(\d+)$/))) return void (out.style.aspectRatio = `${m[1]} / ${m[2]}`);
  if (name === "aspect-square") return void (out.style.aspectRatio = "1");
  if ((m = name.match(/^opacity-(\d+)$/))) return void (out.style.opacity = String(+m[1] / 100));
  // Text
  if (name === "truncate") return void (out.text.truncate = "true");
  if (name === "tabular-nums") return void (out.text.tabular = "true");
  if (name === "font-mono") return void (out.text.mono = "true");
  if (name === "line-through") return void (out.text.style = '{ textDecorationLine: "line-through" }');
  if ((m = name.match(/^line-clamp-(\d)$/))) return void (out.text.numberOfLines = m[1]);
  if ((m = name.match(/^font-(regular|medium|semibold|bold)$/))) return void (out.text.weight = quote(m[1]));
  if ((m = name.match(/^text-(left|center|right)$/))) return void (out.text.align = quote(m[1]));
  if ((m = name.match(/^text-([\w-]+)$/))) {
    if (m[1] === "balance" || m[1] === "current") return;
    if (VARIANTS.has(m[1])) out.text.variant = quote(camel(m[1]));
    else if (m[1].startsWith("display")) out.text.variant = '"display"';
    else out.text.color = quote(camel(m[1]));
    return;
  }
  if (/^(grid|block|contents|inline|inline-block|relative|static|transition.*|duration.*|cursor.*|animate.*|line|border-line|divide-line|border-0|max-w-none|max-w-full|min-h-0|h-auto|w-auto|whitespace-nowrap|wrap-anywhere|leading.*|overflow-y-auto|overflow-x-auto|object-cover|outline-none|align-middle|pointer-events-none|field|group|m-0|flex-row|underline-offset-4|)$/.test(name)) return;
  out.todo.push(name);
}

const emptyStyle = (): Style => ({ props: {}, style: {}, text: {}, todo: [] });
function readClasses(names: string): Style {
  const out = emptyStyle();
  const grid = /(^|\s)grid(\s|$)/.test(names);
  // The line color comes after the side it is on.
  for (const name of names.split(/\s+/).sort((a, b) => Number(/^border-[a-z]{3,}/.test(a)) - Number(/^border-[a-z]{3,}/.test(b)))) readClass(name, out);
  // In a grid these are about the cells, and a phone has one column.
  if (grid) delete out.props.align, delete out.props.justify;
  return out;
}

class Printer {
  todo: string[] = [];
  ui = new Set<string>();
  native = new Set<string>();
  constructor(private source: ts.SourceFile) {}

  private src = (node: ts.Node) => node.getText(this.source);
  private flag(text: string) {
    this.todo.push(text);
    return `/* TODO(port): ${text.replace(/\*\//g, "")} */`;
  }

  /** The string a class expression stands for, when it is a constant. */
  private constant(node: ts.Expression): string | undefined {
    if (ts.isStringLiteralLike(node)) return node.text;
    if (ts.isIdentifier(node)) {
      const symbol = checker().getSymbolAtLocation(node);
      const declaration = symbol?.valueDeclaration;
      if (declaration && ts.isVariableDeclaration(declaration) && declaration.initializer && ts.isStringLiteralLike(declaration.initializer)) return declaration.initializer.text;
    }
    return undefined;
  }

  private merge(into: Style, next: Style, condition?: string, otherwise = emptyStyle()) {
    if (!condition) {
      Object.assign(into.props, next.props);
      Object.assign(into.style, next.style);
      Object.assign(into.text, next.text);
      into.hidden ||= next.hidden;
      into.row = next.row ?? into.row;
    } else
      for (const part of ["props", "style", "text"] as const)
        for (const key of new Set([...Object.keys(next[part]), ...Object.keys(otherwise[part])])) {
          const base = into[part][key] ?? "undefined";
          into[part][key] = `${condition} ? ${next[part][key] ?? base} : ${otherwise[part][key] ?? base}`;
        }
    into.todo.push(...next.todo, ...otherwise.todo);
  }

  private classes(node: ts.Expression): Style {
    const out = emptyStyle();
    const read = (n: ts.Expression) => {
      const text = this.constant(n);
      if (text !== undefined) return this.merge(out, readClasses(text));
      if (ts.isCallExpression(n) && this.src(n.expression) === "cn") return n.arguments.forEach(read);
      if (ts.isTemplateExpression(n)) {
        this.merge(out, readClasses(n.head.text));
        for (const span of n.templateSpans) read(span.expression), this.merge(out, readClasses(span.literal.text));
        return;
      }
      if (ts.isBinaryExpression(n) && n.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken) {
        const then = this.constant(n.right);
        if (then !== undefined) return this.merge(out, readClasses(then), this.src(n.left));
      }
      if (ts.isConditionalExpression(n)) {
        const [a, b] = [this.constant(n.whenTrue), this.constant(n.whenFalse)];
        if (a !== undefined && b !== undefined) return this.merge(out, readClasses(a), this.src(n.condition), readClasses(b));
      }
      out.todo.push(this.src(n));
    };
    read(node);
    return out;
  }

  private print = (props: Props) =>
    Object.entries(props)
      .filter(([, value]) => value !== "undefined")
      .map(([key, value]) => (value === "true" ? ` ${key}` : /^"[^"]*"$/.test(value) ? ` ${key}=${value}` : ` ${key}={${value}}`))
      .join("");

  /** Full width is what a column does by itself, and `flex` in a row. */
  private width(box: Props, ctx: Ctx) {
    if (box.w !== '"100%"' || ctx === ROOT_CTX) return;
    if (ctx.row) (box.flex = "true"), delete box.w;
    else if (!ctx.align || ctx.align === '"stretch"') delete box.w;
  }

  /** Fields take a style, not the layout props of a Box. */
  private asStyle(box: Props, style: Props) {
    for (const [key, css] of Object.entries({ flex: "flex", w: "width", minW: "minWidth", maxW: "maxWidth", self: "alignSelf", mt: "marginTop" }))
      if (box[key]) (style[css] = box[key] === "true" ? "1" : key === "mt" ? String(+box[key] * 4) : box[key]), delete box[key];
  }

  private use(name: string) {
    this.ui.add(name);
    return name;
  }

  /** Any expression, with the JSX in it ported. */
  expr(node: ts.Node, ctx: Ctx): string {
    if (ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node)) return this.element(node, ctx);
    if (ts.isJsxFragment(node)) return `<>${this.children(node.children, ctx)}</>`;
    const start = node.getStart(this.source);
    let out = "";
    let at = start;
    const parts: ts.Node[] = [];
    node.forEachChild((child) => void parts.push(child));
    for (const child of parts.sort((a, b) => a.getStart(this.source) - b.getStart(this.source))) {
      if (!hasJsx(child)) continue;
      out += this.source.text.slice(at, child.getStart(this.source)) + this.expr(child, ctx);
      at = child.end;
    }
    return out + this.source.text.slice(at, node.end);
  }

  private isText(node: ts.Expression): boolean {
    if (hasJsx(node)) return false;
    const type = checker().getTypeAtLocation(node);
    const flags = ts.TypeFlags.StringLike | ts.TypeFlags.NumberLike;
    const parts = type.isUnion() ? type.types : [type];
    return parts.some((t) => t.flags & flags) && !parts.some((t) => t.flags & ts.TypeFlags.Object);
  }

  private hasOwnText = (children: readonly ts.JsxChild[]) =>
    children.some((c) => (ts.isJsxText(c) && !c.containsOnlyTriviaWhiteSpaces) || (ts.isJsxExpression(c) && c.expression && this.isText(c.expression)));

  /** Children in a view: loose text gets a Text around it. */
  private children(list: readonly ts.JsxChild[], ctx: Ctx): string {
    const parts = list.filter((c) => !(ts.isJsxText(c) && c.containsOnlyTriviaWhiteSpaces && c.text.includes("\n")));
    let out = "";
    let words = "";
    const flush = () => {
      if (words.trim()) out += `<${this.use("Text")}${this.print(ctx.text)}>${words.trim()}</Text>`;
      words = "";
    };
    for (const child of parts) {
      const loose = ts.isJsxText(child) || (ts.isJsxExpression(child) && child.expression && this.isText(child.expression));
      const text = ts.isJsxExpression(child) ? (child.expression ? `{${this.expr(child.expression, ctx)}}` : "") : ts.isJsxText(child) ? child.text : this.element(child as ts.JsxElement, ctx);
      if (loose && !ctx.raw) words += text;
      else flush(), (out += text);
    }
    flush();
    return out;
  }

  /** Whether an element is text all the way down: words, and inline elements with words. */
  private inline(node: ts.JsxElement | ts.JsxSelfClosingElement): boolean {
    if (ts.isJsxSelfClosingElement(node)) return false;
    const tag = this.src(node.openingElement.tagName);
    if (!/^(p|h\d|span|dt|dd|strong|b|em|time|code|a|s|mark|label|legend|li|div|blockquote|Link|cite)$/.test(tag)) return false;
    const style = this.styleOf(node.openingElement);
    if (style.row !== undefined || style.props.p || style.props.px || style.props.bg || style.props.border) return false;
    const kids = node.children.filter((c) => !(ts.isJsxText(c) && c.containsOnlyTriviaWhiteSpaces));
    return (
      (this.hasOwnText(kids) || (kids.length > 0 && !/^(li|div)$/.test(tag))) &&
      kids.every((c) => {
        if (ts.isJsxText(c)) return true;
        if (ts.isJsxExpression(c)) return !c.expression || !hasJsx(c.expression);
        return ts.isJsxElement(c) && this.inline(c) && !/(^|[\s"'`])block([\s"'`]|$)/.test(this.src(c.openingElement)) && !/^(li|div|p|h\d)$/.test(this.src(c.openingElement.tagName));
      })
    );
  }

  private attributes(node: ts.JsxOpeningLikeElement) {
    const map = new Map<string, ts.Expression | true>();
    for (const attr of node.attributes.properties)
      if (ts.isJsxAttribute(attr)) {
        const value = attr.initializer;
        map.set(this.src(attr.name), !value ? true : ts.isJsxExpression(value) ? value.expression! : (value as ts.Expression));
      }
    return map;
  }

  private styleOf(node: ts.JsxOpeningLikeElement) {
    const value = this.attributes(node).get("className");
    return value && value !== true ? this.classes(value) : emptyStyle();
  }

  private handler(node: ts.Expression, arg: "press" | "value"): string {
    if (!ts.isArrowFunction(node)) return this.src(node);
    const name = node.parameters[0] && this.src(node.parameters[0].name);
    let body = this.src(node.body);
    if (!name) return this.src(node);
    body = body.replace(new RegExp(`\\s*\\b${name}\\.preventDefault\\(\\);?`), "");
    const value = new RegExp(`\\b${name}\\.(currentTarget|target)\\.value\\b`, "g");
    const uses = value.test(body);
    if (uses) body = body.replace(value, "value");
    if (!body.trim()) return "";
    const left = new RegExp(`\\b${name}\\b`).test(body);
    if (left) this.todo.push(`event in ${body.slice(0, 80)}`);
    return `(${left ? this.src(node.parameters[0]) : uses && arg === "value" ? "value" : ""}) => ${body}`;
  }

  private props(node: ts.JsxOpeningLikeElement, tag: string, ctx: Ctx) {
    const out: Props = {};
    const host = /^[a-z]/.test(tag);
    const field = FIELD.test(tag);
    for (const attr of node.attributes.properties) {
      if (ts.isJsxSpreadAttribute(attr)) {
        out[`{...${this.src(attr.expression)}}`] = "true";
        continue;
      }
      const name = this.src(attr.name);
      const init = attr.initializer;
      const value = !init ? "true" : ts.isJsxExpression(init) ? this.expr(init.expression!, { text: {}, raw: true, row: false }) : quote((init as ts.StringLiteral).text);
      const expression = init && ts.isJsxExpression(init) ? init.expression! : undefined;
      if (/^(className|id|htmlFor|type|href|name|asChild|required|title|dateTime|noValidate|tabIndex|data-.*|aria-(labelledby|describedby|haspopup|controls|current|atomic|busy)|autoFocus|enterKeyHint|scope|colSpan)$/.test(name)) {
        if (name === "title" && !host) out.title = value;
        if (name === "type" && field) {
          if (value === '"email"') out.keyboardType = '"email-address"', (out.autoCapitalize = '"none"');
          else if (value === '"password"') out.secureTextEntry = "true";
          else if (value === '"tel"') out.keyboardType = '"phone-pad"';
          else if (value === '"url"') out.keyboardType = '"url"', (out.autoCapitalize = '"none"');
        }
        continue;
      }
      if (name === "onSubmit") continue;
      if (name === "onClick") out.onPress = this.handler(expression!, "press");
      else if (name === "onChange" && field) out.onValueChange = this.handler(expression!, "value");
      else if (name === "aria-invalid") out.invalid = value.replace(/ \|\| undefined$/, "");
      else if (name === "readOnly" && field) out.editable = "false";
      else if (name === "role") {
        if (value === '"status"') out["aria-live"] = '"polite"';
        else if (/alert|group|list|img|progressbar|meter|region|search/.test(value)) out.role = value;
      } else out[name] = value === '"true"' ? "true" : value;
    }
    if (tag === "Button" && ctx.submit && this.attributes(node).get("type")) out.onPress ??= ctx.submit;
    return out;
  }

  private element(node: ts.JsxElement | ts.JsxSelfClosingElement, ctx: Ctx): string {
    const open = ts.isJsxElement(node) ? node.openingElement : node;
    const kids = ts.isJsxElement(node) ? [...node.children] : [];
    const tag = this.src(open.tagName);
    const className = this.src(open).match(/className="([^"]*)"/)?.[1] ?? "";
    if (/(^| )sr-only( |$)/.test(className)) return "";
    const style = this.styleOf(open);
    if (style.hidden) return "";
    const props = this.props(open, tag, ctx);
    const notes = style.todo.filter(Boolean).map((t) => this.flag(t)).join(" ");
    const note = notes && ` ${notes}`;
    const key = props.key;
    delete props.key;
    const keyed = key ? ` key={${key}}` : "";
    const styled = (extra: Props = {}): Props => {
      const all = { ...style.style, ...extra };
      const own = props.style;
      delete props.style;
      if (!Object.keys(all).length) return own ? { style: own } : {};
      const text = Object.entries(all).map(([k, v]) => `${k}: ${v}`).join(", ");
      return { style: own ? `[{ ${text} }, ${own}]` : `{ ${text} }` };
    };

    // Icons
    if (ICON.test(tag) && !/^(EmptyState|Alert)/.test(tag)) {
      delete props["aria-hidden"];
      const size = style.props.size;
      if (ctx.raw) return `<${tag}${keyed}${size ? this.print({ size }) : ""} />`;
      return `<${this.use("Icon")}${keyed} as={${tag === "Icon" ? "Glyph" : tag}}${this.print({ size: size ?? "20", color: style.text.color ?? ctx.text.color ?? "undefined", ...props })}${note} />`;
    }
    if (tag === "img") {
      this.native.add("Image");
      return `<Image${keyed} source={{ uri: ${props.src ?? '""'} }} alt=${props.alt?.startsWith('"') ? props.alt : `{${props.alt ?? '""'}}`} style={{ width: "100%" }}${note} />`;
    }
    if (/^(svg|path|circle|rect|table|thead|tbody|tr|th|td)$/.test(tag)) this.flag(`<${tag}>`);

    // Text
    if (!ctx.raw || /^(span|strong|b|em|time|code|a|s|mark|Link)$/.test(tag))
      if (/^[a-z]/.test(tag) && ts.isJsxElement(node) && this.inline(node)) {
        const own: Props = { ...style.text };
        if (tag === "strong" || tag === "b") own.weight ??= '"semibold"';
        if (tag === "code") own.mono = "true";
        const look: Props = ctx.raw ? own : { ...ctx.text, ...own };
        if (/^h\d$/.test(tag)) {
          if (!/^"h\d"$/.test(look.variant ?? "")) look.role = '"heading"';
          else if (look.weight === '"semibold"') delete look.weight;
        }
        if (look.color === '"fg"' && !ctx.raw) delete look.color;
        if (look.weight === '"regular"' && !ctx.raw) delete look.weight;
        const box: Props = {};
        for (const [k, css] of [["mt", "marginTop"], ["mb", "marginBottom"], ["ml", "marginStart"], ["pl", "paddingStart"], ["pt", "paddingTop"]] as const) if (style.props[k]) box[css] = String(+style.props[k] * 4);
        if (style.props.flex) box.flex = "1";
        if (style.props.shrink === "false") box.flexShrink = "0";
        for (const k of ["w", "maxW", "minW"]) if (style.props[k] && style.props[k] !== '"100%"') box[{ w: "width", maxW: "maxWidth", minW: "minWidth" }[k]!] = style.props[k];
        delete props["aria-label"];
        const list = kids.filter((c) => !(ts.isJsxText(c) && c.containsOnlyTriviaWhiteSpaces && c.text.includes("\n")));
        const inside: Ctx = { ...ctx, text: {}, raw: true };
        const [only] = list;
        const e = list.length === 1 && ts.isJsxExpression(only) ? only.expression : undefined;
        const print = (body: string, k = keyed) => `<${this.use("Text")}${k}${this.print({ ...look, ...props, ...styled(box) })}${note}>${body}</Text>`;
        // An empty text still takes the room of a line.
        if (e && ts.isConditionalExpression(e) && this.src(e.whenFalse) === "null") return `{${this.src(e.condition)} ? ${print(`{${this.src(e.whenTrue)}}`)} : null}`;
        return print(this.children(list, inside));
      }

    const inherited: Props = { ...ctx.text, ...style.text };
    const label = props["aria-label"];
    const row = style.row === true;
    if (tag === "button" || tag === "a" || tag === "label") {
      const box = { ...(row && { row: "true" }), ...style.props };
      return `<${this.use("Pressable")}${keyed}${this.print({ ...box, ...props, ...styled() })}${note}>${this.children(kids, { text: inherited, raw: false, row, align: style.props.align })}</Pressable>`;
    }
    // A control and its label are one here.
    const shown = kids.filter((c) => !ts.isJsxText(c) || !c.containsOnlyTriviaWhiteSpaces);
    if (/^(div|li)$/.test(tag) && shown.length === 2 && ts.isJsxSelfClosingElement(shown[0]) && ts.isJsxElement(shown[1])) {
      const [control, words] = [shown[0], shown[1]];
      const name = this.src(control.tagName);
      if (/^(Checkbox|Switch|RadioGroupItem)$/.test(name) && /^(Label|label)$/.test(this.src(words.openingElement.tagName)))
        return `<${name}${keyed}${this.print(this.props(control, name, ctx))}>${this.children(words.children, { ...ctx, text: {}, raw: true })}</${name}>`;
    }
    if (tag === "div" && shown.length === 2 && ts.isJsxSelfClosingElement(shown[0]) && ts.isJsxSelfClosingElement(shown[1]) && /^Magnifying/.test(this.src(shown[0].tagName))) {
      const box: Props = { ...style.props };
      if (box.flex) delete box.shrink;
      const own: Props = {};
      this.asStyle(box, own);
      if (Object.keys(own).length) box.style = `{ ${Object.entries(own).map(([k, v]) => `${k}: ${v}`).join(", ")} }`;
      return `<${this.use("SearchInput")}${keyed}${this.print({ ...box, ...this.props(shown[1], "SearchInput", ctx) })} />`;
    }
    if (/^[a-z]/.test(tag)) {
      const box: Props = { ...(row && { row: "true" }), ...style.props };
      this.width(box, ctx);
      if (box.shrink === "false" || (box.flex && box.shrink)) delete box.shrink;
      else if (ctx.row && !box.flex && !box.size && !box.w && style.props.shrink !== "false") box.shrink = "true";
      if (/^(ul|ol)$/.test(tag) && label) props.role = '"list"';
      let submit = ctx.submit;
      if (tag === "form") {
        const handler = this.attributes(open).get("onSubmit");
        submit = handler && handler !== true ? this.handler(handler, "press").replace(/^\(\w+\)/, "()") : undefined;
        if (!submit || /^\(\) => \{\s*\}$/.test(submit)) submit = undefined;
      }
      return `<${this.use("Box")}${keyed}${this.print({ ...box, ...props, ...styled() })}${note}>${this.children(kids, { text: inherited, raw: false, row, align: style.props.align, submit })}</Box>`;
    }

    // Lite components
    const flat = this.attributes(open).get("asChild") && !/Trigger$|Close$|Cancel$|Action$/.test(tag);
    if (this.attributes(open).get("asChild") && !flat) props.asChild = "true";
    const cell = /^Table(Cell|Head)$/.test(tag);
    const { align, ...look } = style.text;
    if (cell && align) props.textAlign = align.replace("right", "end").replace("left", "start");
    if (cell && Object.keys(look).length) Object.assign(inherited, { variant: '"small"' }, look);
    if (cell) style.text = Object.keys(look).length ? { variant: '"small"', ...look } : {};
    const holder = HOLDERS.test(tag) || (cell && (Object.keys(look).length > 0 || kids.some((c) => ts.isJsxElement(c) && !/^(Badge|IconButton|Button)$/.test(this.src(c.openingElement.tagName)))));
    if (cell && holder) inherited.variant ??= '"small"';
    if (tag === "Badge" && ctx.row) props.self = ctx.align ?? '"center"';
    const box: Props = { ...style.props };
    this.width(box, ctx);
    if (box.shrink) delete box.shrink;
    if (FIELD.test(tag)) this.asStyle(box, style.style);
    if (row && holder) box.row = "true";
    const text = holder ? {} : { ...style.text };
    if (/Label$/.test(tag)) delete text.weight;
    if (tag === "Link" && box.self) style.style.alignSelf = quote(box.self === '"start"' ? "flex-start" : box.self.slice(1, -1)), delete box.self;
    let list: ts.JsxChild[] = kids;
    if (flat) {
      const child = kids.find((c): c is ts.JsxElement => ts.isJsxElement(c));
      if (child) list = [...child.children];
    }
    const body = this.children(list, { text: holder ? inherited : {}, raw: !holder, row: (holder && row) || cell, align: style.props.align, submit: ctx.submit });
    const attrs = this.print({ ...box, ...text, ...props, ...styled() });
    return body ? `<${tag}${keyed}${attrs}${note}>${body}</${tag}>` : `<${tag}${keyed}${attrs}${note} />`;
  }
}
const ROOT_CTX: Ctx = { text: {}, raw: false, row: false };

async function port(name: string, overwrite: boolean, from = BLOCKS, out = OUT) {
  const file = join(out, `${name}.tsx`);
  if (existsSync(file) && !overwrite) return 0;
  const { source, imports } = readModule(join(from, `${name}.tsx`));
  const printer = new Printer(source);
  let body = source.statements
    .filter((s) => !ts.isImportDeclaration(s) && !(ts.isExpressionStatement(s) && ts.isStringLiteral(s.expression)))
    .map((s) => source.text.slice(s.getFullStart(), s.getStart(source)) + printer.expr(s, ROOT_CTX))
    .join("");
  body = body.replace(/(?<!<)\bIcon\b(?! as=)(?!Button)/g, "Glyph").replace(/\{(\{[^{}]*\? <Text)/g, "$1");
  const lines = imports
    .map((i) => i.getText(source))
    .filter((i) => !/"@\/lib\/cn"|"next\//.test(i))
    .map((i) => i.replace('"@liteds/icons-react"', '"@liteds/icons-react-native"'));
  for (const n of printer.ui) if (!lines.some((l) => l.includes(`{ ${n} }`))) lines.push(`import { ${n} } from "@/components/ui/${kebab(lowerFirst(n))}";`);
  if (printer.native.size) lines.push(`import { ${[...printer.native].join(", ")} } from "react-native";`);
  const order = (l: string) => (/from "react"/.test(l) ? 1 : /from "react-native"/.test(l) ? 2 : /from "@\//.test(l) ? 3 : 0);
  lines.sort((a, b) => order(a) - order(b) || (order(a) === 3 ? a.split('from "')[1].localeCompare(b.split('from "')[1]) : 0));
  const text = `${lines.join("\n")}\n${body}\n`;
  let done = text;
  try {
    done = await format(text, { parser: "typescript", printWidth: 140 });
  } catch (error) {
    console.log(`${name}: ${(error as Error).message.split("\n")[0]}`);
  }
  mkdirSync(out, { recursive: true });
  writeFileSync(file, done);
  if (printer.todo.length) console.log(`${name} (${pascal(name)}): ${printer.todo.join(" | ")}`);
  return printer.todo.length;
}

async function main() {
  const args = process.argv.slice(2);
  const wanted = args.filter((a) => !a.startsWith("--"));
  if (args.includes("--examples")) {
    // Drafts of the docs examples (scripts/port/examples.ts), to finish by hand.
    for (const name of listSources(EXAMPLES).filter((n) => existsSync(join(OUT, "../ui", `${n}.tsx`)))) await port(name, true, EXAMPLES, join(ROOT, ".port/react-native"));
    return;
  }
  const names = wanted.length ? wanted : listSources(BLOCKS).filter((n) => !LEFT_OUT.has(n));
  let open = 0;
  for (const name of names) open += await port(name, args.includes("--overwrite"));
  console.log(`${names.length} blocks, ${open} places to finish by hand`);
}

void main();

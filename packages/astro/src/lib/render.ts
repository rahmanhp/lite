import type { AstroGlobal } from "astro";
import { markHTMLString } from "astro/runtime/server/index.js";
import { cn } from "@/lib/cn";
import { type Content, iconHtml, isHtml, isIcon } from "@/lib/content";

/** Helpers for the frontmatter of the `.astro` components. */

type Page = Pick<AstroGlobal, "slots" | "request" | "props">;

const counters = new WeakMap<object, number>();
/** An id that is on the page only once, and is the same each time the page is built. */
export function useId(astro: Pick<AstroGlobal, "request">) {
  const next = (counters.get(astro.request) ?? 0) + 1;
  counters.set(astro.request, next);
  return `liteds-${next}`;
}

let icons = 0;
/** Something from the data of a component, ready for a template: a text, an icon or HTML. */
export function show(value: Content): unknown {
  if (Array.isArray(value)) return value.map(show);
  if (isHtml(value)) return markHTMLString(value.html);
  if (isIcon(value)) return markHTMLString(iconHtml(value, { id: `i${(icons = (icons + 1) % 1e6)}-` }));
  return value;
}

/** The HTML of a slot, or nothing when it is empty. Read a slot once only: its scripts are in the HTML. */
export async function slot(astro: Pick<AstroGlobal, "slots">, name = "default") {
  if (!astro.slots.has(name)) return undefined;
  const html = await astro.slots.render(name);
  return html && html.replace(/<!--[\s\S]*?-->/g, "").trim() ? markHTMLString(html) : undefined;
}

const VOID = /^(area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/i;
/** The elements at the top of a piece of HTML, one by one. */
export function topLevel(source: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let from = 0;
  for (const match of source.matchAll(/<!--[\s\S]*?-->|<(script|style|textarea|title)\b[\s\S]*?<\/\1\s*>|<(\/?)([a-zA-Z][\w-]*)(?:"[^"]*"|'[^']*'|[^>"'])*>/g)) {
    const [tag, whole, end, name = ""] = match;
    if (depth === 0) from = match.index;
    if (tag.startsWith("<!--")) continue;
    if (end) depth -= 1;
    else if (!whole && !VOID.test(name) && !tag.endsWith("/>")) depth += 1;
    if (depth === 0) out.push(source.slice(from, match.index + tag.length));
  }
  return out;
}

/** The elements in the slot, one by one, without their scripts. */
export async function items(astro: Pick<AstroGlobal, "slots">) {
  let scripts = "";
  const html = String((await slot(astro)) ?? "").replace(/<script\b[\s\S]*?<\/script>/g, (script) => {
    scripts += script;
    return "";
  });
  return { items: topLevel(html).map((item) => markHTMLString(item)), scripts: markHTMLString(scripts) };
}

/** A part that comes in as a prop (a text, an icon, HTML) or as the slot of the same name. */
export async function part(astro: Page, name: string, value: Content = astro.props[name]) {
  return (await slot(astro, name)) ?? show(value);
}

const TAG = /^((?:\s|<!--[\s\S]*?-->|<(script|style)\b[\s\S]*?<\/\2>|<link\b[^>]*>)*)<([a-zA-Z][\w-]*)((?:\s+[^\s=>/"']+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>"']+))?)*)\s*(\/?>)/;
const ATTRIBUTE = /([^\s=>/"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>"']+)))?/g;
const escape = (value: string) => value.replace(/&(?!#?\w+;)/g, "&amp;").replace(/"/g, "&quot;");

/**
 * `asChild`: gives attributes to the first element of the slot instead of rendering one around it. The element keeps what
 * it has itself; classes and styles are put together. The slots `before` and `after` go inside it.
 */
export async function asChild(astro: Pick<AstroGlobal, "slots">, attributes: Record<string, unknown>) {
  const html = String((await slot(astro)) ?? "");
  const found = TAG.exec(html);
  if (!found) throw new Error("`asChild` needs one element in the slot.");
  const [all, before, , tag, own, end] = found;
  const out = new Map<string, string | true>();
  for (const [name, value] of Object.entries(attributes)) {
    if (value === undefined || value === null || (value === false && !name.startsWith("aria-"))) continue;
    out.set(name, value === true && !name.startsWith("aria-") ? (name.startsWith("data-") ? "" : true) : escape(name === "style" ? css(value) : String(value)));
  }
  for (const [, name, a, b, c] of own.matchAll(ATTRIBUTE)) {
    const value = a ?? b ?? c;
    const theirs = out.get(name);
    if (name === "class" && typeof theirs === "string") out.set(name, cn(theirs, value));
    else if (name === "style" && typeof theirs === "string") out.set(name, `${theirs};${value}`);
    else if (/^data-liteds(-part)?$/.test(name) && theirs) out.set(name, `${value} ${theirs}`);
    else out.set(name, value === undefined ? true : escape(value));
  }
  const text = [...out].map(([name, value]) => (value === true ? ` ${name}` : ` ${name}="${value}"`)).join("");
  const open = `${before}<${tag}${text}${end}`;
  const inside = html.slice(all.length);
  const [first = "", last = ""] = [await slot(astro, "before"), await slot(astro, "after")];
  const close = inside.lastIndexOf(`</${tag}>`);
  return markHTMLString(close < 0 ? open + inside : open + first + inside.slice(0, close) + last + inside.slice(close));
}

const UNITLESS = /^(opacity|zoom|scale|order|orphans|widows|lineHeight|fontWeight|zIndex|tabSize|aspectRatio|columnCount|animationIterationCount|(flex|grid)(?!.*(Basis|Gap)).*|(fill|stroke|stop|flood)(?!Width$|Dash).*)$/;
/** Inline styles as text, the later ones on top. A number is a length in px, except where CSS takes plain numbers. */
export function css(...styles: unknown[]): string {
  return styles
    .flatMap((style) => {
      if (!style || typeof style === "string") return style ? [String(style).replace(/;\s*$/, "")] : [];
      return Object.entries(style)
        .filter(([, value]) => value !== undefined && value !== null && value !== false && value !== "")
        .map(([name, value]) => {
          const unit = typeof value === "number" && value !== 0 && !name.startsWith("--") && !UNITLESS.test(name) ? "px" : "";
          return `${name.startsWith("--") ? name : name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}:${value}${unit}`;
        });
    })
    .join(";");
}

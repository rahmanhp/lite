import { JSDOM } from "jsdom";

/**
 * The React components are the reference. Every framework package renders the same blocks on the server, and
 * `markup()` brings both results to the same form: made-up ids, comments and white space say nothing, and neither do
 * the attributes that Radix (React) and its counterpart (Reka, Bits…) each add in their own way.
 */

const MADE_UP_ID = /^(_r_|_R_|radix-|reka-|bits-|liv-|liteds-|v-\d|«)|(_R_|_r_|-v-\d)/;
/** Attributes of the primitive libraries that differ and mean the same, or that only their own scripts read. */
const LIBRARY_ATTRIBUTES =
  /^(data-(liteds.*|active|grace-area-trigger|menu-item|navigation-menu-trigger|orientation|state|max|value|mode|placeholder|hidden|input-otp.*|radix-.*|reka-.*|v-.*)|dir|aria-(required|controls)|textalign)$/;
/** The hidden form fields behind a checkbox, a switch, a radio or a select. */
const isHiddenField = (element: Element) =>
  element.getAttribute("aria-hidden") === "true" && ["INPUT", "SELECT"].includes(element.tagName);
/** Parts that are a radio in one library and a toggle in the other, with one stop for Tab placed at another moment. */
const LOOSE_PARTS: Record<string, RegExp> = {
  "toggle-group": /^role$/,
  "toggle-group-item": /^(role|tabindex|value|aria-(checked|pressed))$/,
  "tabs-trigger": /^(tabindex|type)$/,
  "radio-group-item": /^tabindex$/,
  checkbox: /^(value|aria-disabled)$/,
  "icon-button": /^tabindex$/,
  "navigation-menu-trigger": /^type$/,
};

const words = (value: string) => value.split(/\s+/).filter(Boolean).sort().join(" ");

function style(value: string) {
  return value
    .split(/;(?![^(]*\))/)
    .map((rule) => rule.trim().replace(/\s*([:,])\s*/g, "$1").replace(/\b0px\b/g, "0").replaceAll("radix", "reka"))
    .filter((rule) => rule && !rule.startsWith("--reka-"))
    .sort()
    .join(";");
}

function attribute(name: string, value: string) {
  if (name === "class") return words(value).replaceAll("--radix-", "--reka-");
  if (name === "style") return style(value);
  return value
    .split(/(\s+|#|\))/)
    .map((part) => (MADE_UP_ID.test(part) ? "ID" : part))
    .join("");
}

/** One line for each element and text, indented by depth. */
export function markup(html: string): string {
  const { document } = new JSDOM(`<body>${html.replace(/<!--[\s\S]*?-->/g, "")}</body>`).window;
  const lines: string[] = [];
  let text: number | null = null;
  const walk = (node: ChildNode, depth: number) => {
    const indent = "  ".repeat(depth);
    if (node.nodeType === 3) {
      // White space counts in code.
      if (node.parentElement?.closest("pre")) {
        const raw = JSON.stringify(node.textContent).slice(1, -1);
        if (text === depth) lines[lines.length - 1] += raw;
        else if (raw) lines.push(indent + raw);
        text = depth;
        return;
      }
      const words = (node.textContent ?? "").replace(/\s+/g, " ").trim();
      if (!words) return;
      if (text === depth) lines[lines.length - 1] += words;
      else lines.push(indent + words);
      text = depth;
      return;
    }
    if (node.nodeType !== 1 || isHiddenField(node as Element)) return;
    const element = node as Element;
    const loose = LOOSE_PARTS[element.getAttribute("data-slot") ?? (element.getAttribute("role") === "tab" ? "tabs-trigger" : "")];
    const attributes = [...element.attributes]
      .filter(({ name }) => !LIBRARY_ATTRIBUTES.test(name) && !loose?.test(name))
      .map(({ name, value }) => [name.toLowerCase(), attribute(name, value)])
      .filter(([name, value]) => !((name === "class" || name === "style") && !value) && !(name === "id" && value === "ID"))
      .map(([name, value]) => `${name}="${value}"`)
      .sort();
    lines.push(`${indent}<${[element.localName, ...attributes].join(" ")}>`);
    text = null;
    for (const child of element.childNodes) walk(child, depth + 1);
    text = null;
  };
  for (const child of document.body.childNodes) walk(child, 0);
  return lines.join("\n");
}

/** Blocks whose markup comes from a library that each framework has its own version of, with the reason. */
export const LIBRARY_BLOCKS: Record<string, string> = {
  "book-meeting": "the calendar: react-day-picker in React",
  "command-palette": "the command menu: cmdk in React, which shows no items on the server",
  "kanban-board": "dnd-kit adds its attributes at another moment",
  "workflow-builder": "the canvas: React Flow in React",
};

import { JSDOM } from "jsdom";

/**
 * The React components are the reference. Every framework package renders the same blocks on the server, and
 * `markup()` brings both results to the same form: made-up ids, comments and white space say nothing, and neither do
 * the attributes that Radix (React) and its counterpart (Reka, Bits…) each add in their own way.
 */

const MADE_UP_ID = /^(_r_|_R_|radix-|reka-|bits-|liv-|liteds-|li\w+-|v-\d|ng-\d|s\d+(-|$)|c\d+(-|$)|«)|(_R_|_r_|-v-\d)/;
/** Attributes of the primitive libraries that differ and mean the same, or that only their own scripts read. */
const LIBRARY_ATTRIBUTES =
  /^(data-(liteds.*|active|grace-area-trigger|menu-item|navigation-menu-trigger|orientation|state|max|value|mode|placeholder|hidden|input-otp.*|radix-.*|reka-.*|v-.*)|dir|aria-(required|controls)|textalign)$/;
/** Bits UI (Svelte) names each part, `data-tabs-trigger`, and Svelte catches a picture that loads before the page is ready. */
const BITS_ATTRIBUTES =
  /^(data-(delay-duration|min|status|heading-level|label-root|(accordion|alert-dialog|avatar|checkbox|collapsible|dialog|dropdown-menu|navigation-menu|pin-input|popover|progress|radio-group|scroll-area|select|separator|slider|switch|tabs|toggle|toggle-group|toolbar|tooltip)(-[a-z-]+)?)|onload|onerror)$/;
/** Lists with one stop for Tab: Radix keeps a stop on the list itself until the page is ready. Lying down is how they start. */
const ONE_STOP = /^(group|radiogroup|tablist|toolbar)$/;
/** The hidden form fields behind a checkbox, a switch, a radio or a select. */
const isHiddenField = (element: Element) =>
  element.getAttribute("aria-hidden") === "true" && ["INPUT", "SELECT"].includes(element.tagName);
/** Parts that are a radio in one library and a toggle in the other, with one stop for Tab placed at another moment. */
const LOOSE_PARTS: Record<string, RegExp> = {
  "toggle-group": /^role$/,
  "toggle-group-item": /^(role|tabindex|value|aria-(checked|pressed))$/,
  "tabs-trigger": /^(tabindex|type)$/,
  "radio-group": /^aria-disabled$/,
  "radio-group-item": /^(tabindex|value)$/,
  checkbox: /^(value|aria-(disabled|readonly))$/,
  switch: /^value$/,
  separator: /^aria-(hidden|orientation)$/,
  "select-trigger": /^aria-(autocomplete|haspopup)$/,
  progress: /^value$/,
  // Set once the page is ready in one of them.
  "tabs-content": /^aria-labelledby$/,
  "accordion-content": /^(role|aria-labelledby)$/,
  "accordion-trigger": /^(tabindex|aria-disabled)$/,
  "icon-button": /^tabindex$/,
  "navigation-menu-trigger": /^(type|tabindex)$/,
  "navigation-menu-link": /^tabindex$/,
};

/** The same parts where a component gives them no `data-slot`. */
const ROLE_PARTS: Record<string, string> = { tab: "tabs-trigger", tabpanel: "tabs-content" };

const words = (value: string) => value.split(/\s+/).filter(Boolean).sort().join(" ");

function style(value: string) {
  return value
    .split(/;(?![^(]*\))/)
    .map((rule) => rule.trim().replace(/\s*([:,])\s*/g, "$1").replace(/\b0px\b/g, "0").replaceAll("radix", "reka"))
    .filter((rule) => rule && !/^(--(reka|bits)-|outline:none|(animation-(name|duration)|transition-duration):(none|0s)$)/.test(rule))
    .sort()
    .join(";");
}

function attribute(name: string, value: string) {
  if (name === "class") return words(value.replace(/--(radix|bits)-/g, "--reka-").replaceAll("-anchor-", "-trigger-"));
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
    const role = element.getAttribute("role") ?? "";
    const loose = LOOSE_PARTS[element.getAttribute("data-slot") ?? ROLE_PARTS[role]];
    const attributes = [...element.attributes]
      .filter(({ name }) => !LIBRARY_ATTRIBUTES.test(name) && !BITS_ATTRIBUTES.test(name) && !loose?.test(name))
      .filter(({ name, value }) => !(ONE_STOP.test(role) && (name === "tabindex" || (name === "aria-orientation" && value === "horizontal"))))
      .map(({ name, value }) => [name.toLowerCase(), attribute(name, value)])
      .filter(([name, value]) => !((name === "class" || name === "style") && !value) && !(name === "id" && value === "ID"))
      .map(([name, value]) => `${name}="${value}"`)
      .sort();
    lines.push(`${indent}<${[element.localName, ...attributes].join(" ")}>`);
    text = null;
    // A closed panel is empty in one library, and hidden with its content in the other.
    if (!element.hasAttribute("hidden")) for (const child of element.childNodes) walk(child, depth + 1);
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

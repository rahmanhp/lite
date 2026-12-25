/** Names that differ between React and HTML (shared by every port), and between Radix and Reka UI (Vue). */

/** React spellings of HTML and SVG attributes. Anything not here keeps its name. */
export const HTML_ATTRS: Record<string, string> = {
  className: "class",
  htmlFor: "for",
  strokeWidth: "stroke-width",
  strokeLinecap: "stroke-linecap",
  strokeLinejoin: "stroke-linejoin",
  strokeDasharray: "stroke-dasharray",
  strokeDashoffset: "stroke-dashoffset",
  strokeOpacity: "stroke-opacity",
  fillOpacity: "fill-opacity",
  fillRule: "fill-rule",
  clipRule: "clip-rule",
  clipPath: "clip-path",
  textAnchor: "text-anchor",
  stopColor: "stop-color",
  stopOpacity: "stop-opacity",
  vectorEffect: "vector-effect",
  dominantBaseline: "dominant-baseline",
};
const LOWER = [
  "tabIndex", "readOnly", "autoComplete", "autoFocus", "autoCapitalize", "autoCorrect", "maxLength", "minLength", "inputMode", "spellCheck", "contentEditable",
  "colSpan", "rowSpan", "srcSet", "srcDoc", "crossOrigin", "playsInline", "autoPlay", "dateTime", "encType", "noValidate", "enterKeyHint",
  "referrerPolicy", "allowFullScreen", "accessKey", "useMap", "formAction", "hrefLang", "fetchPriority",
];
for (const name of LOWER) HTML_ATTRS[name] = name.toLowerCase();

/** CSS properties whose numbers have no unit. */
export const UNITLESS = new Set([
  "opacity", "zIndex", "flex", "flexGrow", "flexShrink", "order", "fontWeight", "lineHeight", "scale", "zoom", "gridRow", "gridColumn", "gridRowStart",
  "gridRowEnd", "gridColumnStart", "gridColumnEnd", "columnCount", "fillOpacity", "strokeOpacity", "strokeWidth", "strokeDashoffset", "animationIterationCount",
  "aspectRatio", "tabSize", "orphans", "widows",
]);

export const VOID_TAGS = new Set(["area", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);

/** Host events whose React name only needs lower case are left out. */
export const EVENTS: Record<string, string> = { onDoubleClick: "dblclick" };

/** Radix parts whose Reka UI name is not "<Primitive><Part>". */
export const REKA: Record<string, string> = {
  "Slot.Root": "Slot",
  "Label.Root": "Label",
  "Separator.Root": "Separator",
  "AspectRatio.Root": "AspectRatio",
  "Toggle.Root": "Toggle",
};

export const kebab = (name: string) => name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
export const pascal = (name: string) => name.replace(/(^|-)(\w)/g, (_, __, c: string) => c.toUpperCase());
export const lowerFirst = (name: string) => name[0].toLowerCase() + name.slice(1);

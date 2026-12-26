/**
 * What a component shows from its data, such as the icon of a row. Data goes from the server to the browser, so it is
 * plain: a text, the SVG data of an icon from `@liteds/icons`, or HTML in `html()`.
 */
const HTML = Symbol.for("liteds.html");
export type Html = { [HTML]: true; html: string };
export type Content = string | number | bigint | boolean | null | undefined | Html | VNodeLike | Content[];
/** An element, in the Preact parts. */
type VNodeLike = { type: unknown; props: unknown; key: unknown };

/** HTML as part of the data of a component. It is shown as it is: never put text from visitors in it. */
export const html = (value: string): Html => ({ [HTML]: true, html: value });
export const isHtml = (value: unknown): value is Html => typeof value === "object" && value !== null && (value as Html)[HTML] === true;

/** The SVG data of one icon, such as `heartStrokeIcon` from `@liteds/icons`. */
export type IconData = string;
// Only shapes with plain attributes, so a text from a visitor can never bring a script or a link along.
const ICON = /^(<\/?(path|defs|g|circle|ellipse|rect|line|polyline|polygon|mask|clipPath|title)(\s+(?!on|href|style)[a-z][\w-]*="[^"<>]*")*\s*\/?>)+$/i;
export const isIcon = (value: unknown): value is IconData => typeof value === "string" && value.startsWith("<") && ICON.test(value);

const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

/** An `<svg>` from the data of an icon. Masks get the id in front, so several icons can share a page. */
export function iconHtml(data: IconData, { id = "", size = 24, title, className }: { id?: string; size?: number; title?: string; className?: string } = {}) {
  const body = data.replace(/id="([^"]+)"/g, `id="${id}$1"`).replace(/url\(#/g, `url(#${id}`);
  const name = title ? `role="img"><title>${escape(title)}</title>` : 'aria-hidden="true">';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" focusable="false"${className ? ` class="${escape(className)}"` : ""} ${name}${body}</svg>`;
}

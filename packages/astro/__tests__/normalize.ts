import { JSDOM } from "jsdom";
import { markup } from "../../../tests/parity/markup";

/** What the React libraries behind Input OTP and Voice Orb add to the first render, and that has no meaning here. */
const plain = (html: string) =>
  html
    .replace(/<noscript>[\s\S]*?<\/noscript>/g, "")
    .replace(/(-webkit-user-select|transform):\s*none;?/g, "")
    .replace(/display:\s*flex;?|font-size:\s*var\(--root-height[^)]*\);?/g, (rule) => (rule.startsWith("font") ? "font-size:16px;" : ""))
    .replace(/transition:\s*scale 300ms;?/g, "")
    .replaceAll(' translate="no"', "")
    // The ids of the masks in `@liteds/icons-astro`.
    .replace(/(id="|url\(#)li[a-z\d]+-(?=system-)/g, "$1liteds-");
export const reactMarkup = (html: string) => markup(plain(html));

/**
 * An `.astro` page has more in it than React's first render: panels that are still closed, the parts of a tab that is not
 * shown, toasts, templates and scripts. Without them, both have to be the same.
 */
export function pageMarkup(html: string) {
  const { document } = new JSDOM(`<body>${plain(html)}</body>`).window;
  const each = (selector: string, run: (element: Element) => void) => document.body.querySelectorAll(selector).forEach(run);
  each("script, template, [data-liteds-layer], [data-liteds=toast], style[data-liteds-style]", (element) => element.remove());
  // The server shows the picture at once, React only when it has loaded.
  each("[data-slot=avatar]", (avatar) => {
    const [image, fallback] = [avatar.querySelector("[data-slot=avatar-image]"), avatar.querySelector("[data-slot=avatar-fallback]")];
    if (fallback) image?.remove();
    fallback?.removeAttribute("hidden");
  });
  // The words of the chosen option: the server knows them here, React only once the list has been open.
  each("[data-liteds-part=select-value], [data-slot=select-trigger] > span", (value) => value.replaceChildren());
  // Astro hands the name of the slot on to a component as a prop. Outside a shadow tree it does nothing.
  each("[slot]", (element) => element.removeAttribute("slot"));
  // Something the browser shows later, such as the check of a box, is not there at all in React.
  each("[data-liteds-indicator][hidden], [data-liteds-value][hidden], [data-liteds-part$=place][hidden]", (element) => element.remove());
  each("[hidden]", (element) => element.replaceChildren());
  const wrappers = [...document.body.querySelectorAll("*")].filter((element) => element.localName.startsWith("liteds-"));
  wrappers.forEach((element) => element.replaceWith(...element.childNodes));
  return markup(document.body.innerHTML);
}

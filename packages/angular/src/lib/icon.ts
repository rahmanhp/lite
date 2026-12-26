import { Component, ElementRef, Renderer2, effect, inject, input } from "@angular/core";
import { uid } from "./reactive";

/** The shapes of an icon as elements, one by one: SVG has no `innerHTML` on the server. */
function draw(source: string, renderer: Renderer2) {
  // Two copies of an icon on one page can't share the id of a mask.
  const mark = /\sid="/.test(source) ? `${uid()}-` : "";
  const roots: SVGElement[] = [];
  const parents: SVGElement[] = [];
  for (const [, closing, tag, attributes, alone] of source.matchAll(/<(\/?)([a-zA-Z]+)((?:\s+[\w:-]+="[^"]*")*)\s*(\/?)>/g)) {
    if (tag === "svg") continue;
    if (closing) {
      parents.pop();
      continue;
    }
    const element = renderer.createElement(tag, "svg") as SVGElement;
    for (const [, name, value] of attributes.matchAll(/([\w:-]+)="([^"]*)"/g))
      renderer.setAttribute(element, name, name === "id" ? mark + value : value.replace("url(#", `url(#${mark}`));
    if (parents.length) renderer.appendChild(parents[parents.length - 1], element);
    else roots.push(element);
    if (!alone) parents.push(element);
  }
  return roots;
}

/**
 * An icon of `@liteds/icons-angular` on an `<svg>` of your own, so classes and sizes work on the picture itself:
 * `<svg [liteIcon]="checkStrokeIcon" class="size-4"></svg>`. It is hidden from screen readers; the text next to it, or
 * the `aria-label` of its button, says what it means.
 */
@Component({
  selector: "svg[liteIcon]",
  template: "",
  host: {
    xmlns: "http://www.w3.org/2000/svg",
    viewBox: "0 0 24 24",
    width: "24",
    height: "24",
    fill: "currentColor",
    focusable: "false",
    "aria-hidden": "true",
    // The shapes are drawn by hand: nothing for hydration to match.
    ngSkipHydration: "true",
  },
})
export class Icon {
  /** The shapes: `checkStrokeIcon` and the others are strings. */
  readonly icon = input.required<string>({ alias: "liteIcon" });

  constructor() {
    const renderer = inject(Renderer2);
    const element = inject<ElementRef<SVGElement>>(ElementRef).nativeElement;
    effect(() => {
      const shapes = draw(this.icon(), renderer);
      while (element.firstChild) renderer.removeChild(element, element.firstChild);
      for (const shape of shapes) renderer.appendChild(element, shape);
    });
  }
}

import {
  Component,
  type ComponentRef,
  Directive,
  type EmbeddedViewRef,
  TemplateRef,
  type Type,
  ViewContainerRef,
  afterEveryRender,
  effect,
  inject,
  input,
  signal,
  untracked,
} from "@angular/core";
import { Icon } from "./icon";

/** An icon in your data: `{ icon: coffeeStrokeIcon }`. */
export type IconContent = { icon: string; class?: string };
/** A component in your data: `{ component: StatusBadge, inputs: { status: "paid" } }`. */
export type ComponentContent = { component: Type<unknown>; inputs?: Record<string, unknown>; class?: string };

/** Text with a look of its own: `{ text: "Late", class: "text-danger" }`. */
export type TextContent = { text: string; class?: string };

/** A template with its own data: `{ template: statusCell, context: { row } }` for `<ng-template #statusCell let-row="row">`. */
export type TemplateContent = { template: TemplateRef<unknown>; context?: object };

/** What a slot-like input takes: text, a `<ng-template #ref>`, an icon, a component, or a list of them. */
export type Content =
  | string
  | number
  | TemplateRef<unknown>
  | IconContent
  | ComponentContent
  | TextContent
  | TemplateContent
  | readonly Content[]
  | boolean
  | null
  | undefined;

/** Whether two pieces of data show the same, so what is on the page can stay. */
function isSame(a: Content, b: Content): boolean {
  if (a === b) return true;
  if (typeof a !== "object" || typeof b !== "object" || !a || !b || a instanceof TemplateRef || b instanceof TemplateRef) return false;
  if (Array.isArray(a) || Array.isArray(b))
    return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((one, i) => isSame(one as Content, b[i] as Content));
  return isAlike(a, b);
}
function isAlike(a: object, b: object): boolean {
  const [one, two] = [Object.entries(a), b as Record<string, unknown>];
  return (
    one.length === Object.keys(b).length &&
    one.every(
      ([key, value]) =>
        Object.is(value, two[key]) ||
        ((key === "context" || key === "inputs") && Boolean(value) && Boolean(two[key]) && isAlike(value as object, two[key] as object)),
    )
  );
}

@Component({ selector: "span[liteText]", template: "{{ liteText() }}" })
class Text {
  readonly liteText = input.required<string>();
}

/**
 * Shows a `Content`. The template it is on is for text:
 * `<ng-container *liteRender="title(); let text">{{ text }}</ng-container>`.
 */
@Directive({ selector: "[liteRender]" })
export class Render {
  readonly content = input.required<Content>({ alias: "liteRender" });
  /** What the template of the caller gets: `let-item` is `$implicit`. */
  readonly context = input<object | null>(null, { alias: "liteRenderWith" });

  static ngTemplateContextGuard(_directive: Render, _context: unknown): _context is { $implicit: string | number } {
    return true;
  }

  constructor() {
    const text = inject<TemplateRef<{ $implicit: string | number }>>(TemplateRef);
    const views = inject(ViewContainerRef);
    let shown: Content;
    let textView: EmbeddedViewRef<{ $implicit: string | number }> | undefined;
    let given: EmbeddedViewRef<object>[] = [];
    let part: ComponentRef<unknown> | undefined;

    const add = (content: Content) => {
      if (Array.isArray(content)) return content.forEach(add);
      if (content === null || content === undefined || typeof content === "boolean" || content === "") return;
      if (typeof content === "object" && content instanceof TemplateRef) {
        given.push(views.createEmbeddedView(content as TemplateRef<object>, { ...untracked(this.context) }, { injector: views.injector }));
      } else if (typeof content === "object" && "template" in content) {
        views.createEmbeddedView(content.template as TemplateRef<object>, { ...content.context }, { injector: views.injector });
      } else if (typeof content !== "object") {
        textView = views.createEmbeddedView(text, { $implicit: content });
      } else {
        const {
          component,
          inputs,
          class: name,
        } = "icon" in content
          ? { component: Icon, inputs: { liteIcon: content.icon }, class: content.class }
          : "text" in content
            ? { component: Text, inputs: { liteText: content.text }, class: content.class }
            : (content as ComponentContent);
        part = views.createComponent(component);
        for (const [key, value] of Object.entries(inputs ?? {})) part.setInput(key, value);
        if (name) (part.location.nativeElement as Element).setAttribute("class", name);
      }
    };

    effect(() => {
      const content = this.content();
      untracked(() => {
        const isText = (value: Content): value is string | number =>
          (typeof value === "string" && value !== "") || typeof value === "number";
        if (textView && isText(content) && isText(shown)) {
          textView.context.$implicit = content;
          textView.markForCheck();
        } else if (!isSame(content, shown) || !views.length) {
          views.clear();
          textView = part = undefined;
          given = [];
          add(content);
        }
        shown = content;
      });
    });
    effect(() => {
      const context = this.context();
      for (const view of given) {
        Object.assign(view.context, context);
        view.markForCheck();
      }
    });
  }
}

const probes = new WeakMap<TemplateRef<unknown>, EmbeddedViewRef<unknown>>();

function nodesOf(children: TemplateRef<unknown>): Node[] {
  let probe = probes.get(children);
  if (!probe) probes.set(children, (probe = untracked(() => children.createEmbeddedView(null))));
  return probe.rootNodes as Node[];
}
const hasContent = (children: TemplateRef<unknown>) =>
  nodesOf(children).some((node) => node.nodeType === 1 || (node.nodeType === 3 && Boolean(node.textContent?.trim())));

/** The text in the content of a component, for effects that work letter by letter. */
export function textOf(children: TemplateRef<unknown>): string {
  return nodesOf(children)
    .filter((node) => node.nodeType !== 8)
    .map((node) => node.textContent)
    .join("")
    .replace(/\s+/g, " ")
    .trim();
}

/** Reads something from the content of a component, again when the content changes. */
function useContent<T>(read: (children: TemplateRef<unknown>) => T) {
  const version = signal(0);
  const seen = new Map<TemplateRef<unknown>, T>();
  afterEveryRender(() => {
    for (const [children, before] of seen) if (read(children) !== before) version.update((n) => n + 1);
  });
  return (children: TemplateRef<unknown>): T => {
    version();
    const now = read(children);
    seen.set(children, now);
    return now;
  };
}

/**
 * Whether a component was given content: `protected readonly filled = useFilled()` and `@if (filled(children))` with
 * `<ng-template #children><ng-content /></ng-template>`. It looks at the content itself, so an `@if` in it counts, also
 * when that changes later.
 */
export const useFilled = () => useContent(hasContent);
/** Whether the content is only text, with no elements. */
export const useIsText = () => useContent((children) => hasContent(children) && nodesOf(children).every((node) => node.nodeType !== 1));
/** The text of the content. */
export const useText = () => useContent(textOf);

/**
 * One child of a component that wraps or counts its children, such as a slide: `<img *liteItem …>`. In an `@for`, give it
 * the key that you track by: `<li *liteItem="order.id">`.
 */
@Directive({ selector: "[liteItem]" })
export class Item {
  readonly key = input<unknown>(undefined, { alias: "liteItem" });
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}

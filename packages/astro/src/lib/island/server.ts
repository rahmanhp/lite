import type { AstroGlobal } from "astro";
import { type ComponentType, h } from "preact";
import { renderToString } from "preact-render-to-string";
import { type Content, type Html, html } from "@/lib/content";
import { IdPrefix } from "@/lib/id";
import { topLevel, useId } from "@/lib/render";
import { pack, revive, shown } from "./values";

/**
 * A component with a state of its own (a chart, a calendar) is a small Preact component. The server draws it as HTML, so
 * the page shows it without JavaScript; `client.ts` wakes it up in the browser. It needs no integration in the Astro
 * config, and Preact is only loaded on pages that use one.
 */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type View = (props: any) => unknown;
type PropsOf<V extends View> = Parameters<V>[0];
type On = `on${Uppercase<string>}${string}`;
/**
 * The props of a component in `.astro`. Callbacks are switches here: the page listens for events instead, such as
 * `liteds:value-change` for `onValueChange`. The ones for a change are always sent; the others, which can also bring a
 * button along (`onRetry`), when you add the prop without a value.
 */
export type IslandProps<V extends View, Hidden extends string = never> = {
  [Name in keyof PropsOf<V> as Name extends Skipped | Hidden ? never : Html extends PropsOf<V>[Name] ? never : Name]: PropsOf<V>[Name];
} & {
  // A text, an icon or HTML can also be the slot of the same name.
  [Name in keyof PropsOf<V> as Name extends Skipped | Hidden ? never : Html extends PropsOf<V>[Name] ? Name : never]?: PropsOf<V>[Name];
} & { [Name in keyof PropsOf<V> as Name extends Hidden ? never : Name extends On ? Name : never]?: boolean } & { class?: string | null };
type Skipped = On | "children" | "className" | "key" | "ref" | "dangerouslySetInnerHTML";

type Options = {
  /** Callbacks that are always sent, with the prop they change: `onValueChange:value`. */
  events?: string[];
  /** `items`: every element in the slot counts as one child. `text`: only the words. */
  children?: "items" | "text";
  /** Functions that show an item, with the prop that holds the items and what tells them apart. */
  show?: Record<string, { items: string[]; by: string }>;
};

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00a0" };
const words = (source: string) =>
  source
    .replace(/<[^>]*>/g, "")
    .replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (all, hex, dec, name) => (hex || dec ? String.fromCodePoint(parseInt(hex ?? dec, hex ? 16 : 10)) : (ENTITIES[name] ?? all)))
    .replace(/\s+/g, " ")
    .trim();

/** `onOpenChange` tells about `open`, `onChange` about `value`. */
const changed = (name: string) => {
  const what = /^on(\w*)Change$/.exec(name)?.[1];
  return what === undefined ? undefined : what ? what[0].toLowerCase() + what.slice(1) : "value";
};
const camel = (name: string) => name.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase());
const nothing = () => {};

/** Draws a component, and gives the attributes its element needs to wake up in the browser. */
export async function island<V extends View>(astro: Pick<AstroGlobal, "props" | "request" | "slots">, view: V, { events = [], children, show = {} }: Options = {}) {
  const { class: className, ...given } = astro.props as Record<string, unknown>;
  const props: Record<string, unknown> = className ? { ...given, className } : given;
  // Scripts of what is in the slots run once, next to the component, however often it draws the slot.
  let scripts = "";
  for (const name of Object.keys(astro.slots)) {
    const source: string | undefined = (await astro.slots.render(name))?.replace(/<script\b[\s\S]*?<\/script>/g, (script: string) => {
      scripts += script;
      return "";
    });
    if (!source || !source.replace(/<!--[\s\S]*?-->/g, "").trim()) continue;
    if (name !== "default") props[camel(name)] = html(source);
    else if (children === "text") props.children = words(source);
    else props.children = children === "items" ? topLevel(source).map(html) : html(source);
  }

  const on = new Map<string, string | undefined>();
  for (const event of events) {
    const [name, prop] = event.split(":");
    on.set(name, prop);
  };
  for (const [name, value] of Object.entries(props)) {
    if (!/^on[A-Z]/.test(name)) continue;
    if (value) on.set(name, on.get(name));
    else on.delete(name);
    delete props[name];
  }
  for (const [name, { items, by }] of Object.entries(show)) {
    const draw = props[name] as ((item: unknown, index: number) => Content) | undefined;
    if (!draw) continue;
    const list = (items.map((prop) => props[prop]).find(Boolean) ?? []) as Record<string, unknown>[];
    const drawn = list.map((item, i) => [item[by], draw(item, i)] as const);
    props[name] = shown({ by, items: new Map(drawn) });
  }

  const id = useId(astro);
  const callbacks = Object.fromEntries([...on.keys()].map((name) => [name, nothing]));
  const all = { ...(revive(props) as Record<string, unknown>), ...callbacks };
  const element = h(view as unknown as ComponentType<Record<string, unknown>>, all);
  return {
    html: renderToString(h(IdPrefix.Provider, { value: id }, element)) + scripts,
    "data-liteds-island": id,
    "data-liteds-props": JSON.stringify(pack(props)),
    "data-liteds-on": [...on].map(([name, prop = changed(name)]) => (prop && prop in props ? `${name}:${prop}` : name)).join(" ") || undefined,
    style: "display:contents",
  };
}

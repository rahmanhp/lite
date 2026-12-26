/** @jsxImportSource preact */
import { type Content, type Html, html, isHtml, isIcon } from "@/lib/content";
import { Icon } from "@/lib/icon";

/**
 * How the props of a component go from the server to the browser: as JSON, with a tag for what JSON has no word for. An
 * object with keys of its own that start with `$` is wrapped, so data from visitors never reads as a tag.
 */
type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

const isPlain = (value: object): value is Record<string, unknown> => {
  const kind = Object.getPrototypeOf(value);
  return kind === Object.prototype || kind === null;
};

/** A function that shows an item (`renderCard`): the server calls it for every item, the browser looks the result up. */
export type Lookup = { by: string; items: Map<unknown, Content> };
class Shown {
  constructor(readonly lookup: Lookup) {}
}
export const shown = (lookup: Lookup) => new Shown(lookup);

export function pack(value: unknown, path = "props"): Json | undefined {
  if (value === undefined || value === null || typeof value === "string" || typeof value === "boolean") return value as Json;
  if (typeof value === "number") return Number.isFinite(value) ? value : { $num: String(value) };
  if (typeof value === "bigint") return String(value);
  if (typeof value !== "object") throw new Error(`${path} is a ${typeof value}, which can't go from the server to the browser. Set it there: element.liteds.update({ … }).`);
  if (Array.isArray(value)) return value.map((item, i) => pack(item, `${path}[${i}]`) ?? null);
  if (isHtml(value)) return { $html: value.html };
  if (value instanceof Date) return { $date: value.toISOString() };
  if (value instanceof Set) return { $set: pack([...value], path)! };
  if (value instanceof Map) return { $map: pack([...value], path)! };
  if (value instanceof Shown) return { $by: value.lookup.by, $items: pack(value.lookup.items, path)! };
  if (value.constructor.name === "RenderTemplateResult") throw new Error(`${path} is an element. Put it in the slot of the same name: <img slot="${path.split(".").at(-1)}" />.`);
  if (!isPlain(value)) throw new Error(`${path} is a ${value.constructor.name}, which can't go from the server to the browser.`);
  const entries = Object.entries(value).flatMap(([key, item]) => {
    const packed = pack(item, `${path}.${key}`);
    return packed === undefined ? [] : [[key, packed] as const];
  });
  const out = Object.fromEntries(entries);
  return entries.some(([key]) => key.startsWith("$")) ? { $obj: out } : out;
}

export function unpack(value: Json): unknown {
  if (typeof value !== "object" || value === null) return value;
  if (Array.isArray(value)) return value.map(unpack);
  if ("$num" in value) return Number(value.$num);
  if ("$html" in value) return html(value.$html as string);
  if ("$date" in value) return new Date(value.$date as string);
  if ("$set" in value) return new Set(unpack(value.$set) as unknown[]);
  if ("$map" in value) return new Map(unpack(value.$map) as [unknown, unknown][]);
  if ("$by" in value) return shown({ by: value.$by as string, items: unpack(value.$items) as Lookup["items"] });
  return Object.fromEntries(Object.entries("$obj" in value ? (value.$obj as Record<string, Json>) : value).map(([key, item]) => [key, unpack(item)]));
}

/** HTML from a slot. Its element takes no part in the layout; Preact leaves what is in it alone. */
const Slotted = ({ value }: { value: Html }) => <liteds-slot style="display:contents" dangerouslySetInnerHTML={{ __html: value.html }} />;

/** Never an icon: what people read or type here is a text, whatever it looks like. */
const TEXT = /^(code|content|text|value|html|src|query|search)$/i;

/** Icons and HTML in the data become elements. */
export function revive(value: unknown, key = ""): unknown {
  if (typeof value === "string") return !TEXT.test(key) && isIcon(value) ? <Icon data={value} /> : value;
  if (typeof value !== "object" || value === null) return value;
  if (Array.isArray(value)) return value.map((item) => revive(item, key));
  if (isHtml(value)) return <Slotted value={value} />;
  if (value instanceof Shown) {
    const { by, items } = value.lookup;
    return (item: Record<string, unknown>) => revive(items.get(item[by]));
  }
  if (!isPlain(value)) return value;
  return Object.fromEntries(Object.entries(value).map(([name, item]) => [name, revive(item, name)]));
}

declare module "preact" {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      "liteds-slot": import("preact").HTMLAttributes<HTMLElement>;
    }
  }
}

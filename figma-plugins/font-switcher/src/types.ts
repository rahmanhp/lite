/** What the main thread and the window send each other. */
export type Mode = "switch" | "redraw";
export type Scope = "selection" | "page" | "pages";

/** What decides the font of a piece of text. A text can have several, so they add up as bits. */
export const DIRECT = 1;
export const STYLE = 2;
export const VARIABLE = 4;
export const LIBRARY = 8;

/** `unlink` is for a part of the texts: they let go of their text style or variable, so other text stays as it is. */
export type Include = { styles: boolean; variables: boolean; library: boolean; instances: boolean; unlink: boolean };
/** The bits that change with these choices. */
export const included = (i: Include) =>
  i.unlink ? DIRECT | STYLE | VARIABLE | LIBRARY : DIRECT | (i.styles ? STYLE : 0) | (i.variables ? VARIABLE : 0) | (i.library ? LIBRARY : 0);

/** A frame at the top of a page (also in a section). Text outside any frame has one without a name. */
export type Frame = { name: string; page: string; pageId: string };
/** One text of the list. `uses` has one entry per font style in it. */
export type TextRow = { id: string; frame: number; text: string; inside: boolean; uses: { family: string; style: string; kind: number }[] };

export type UsedFont = {
  family: string;
  /** False when this computer doesn't have it. */
  available: boolean;
  /** Texts outside instances, counted per combination of the bits above. */
  texts: Record<number, number>;
  /** Texts inside instances. */
  instances: number;
  styles: { name: string; count: number }[];
  textStyles: number;
  /** Ids, because one variable can hold several of the fonts. */
  variables: string[];
};
/** Letters as drawn by Figma. */
export type Shape = { width: number; height: number; /** Of the paths, when they were drawn in another size. */ scale?: number; paths: { d: string; evenodd: boolean }[] };
/** Words to show in the old font, and in the new one once it is known. */
export type Sample = { text: string; from: { family: string; style: string }; to: { family: string; style: string } | null };
export type Family = { family: string; styles: string[] };
export type Page = { id: string; name: string; current: boolean };
export type Listed = { id: string; text: string; why: string };

export type RedrawFound = {
  checked: number;
  /** Texts to redraw, per family. */
  fonts: { family: string; style: string; texts: number; instances: number }[];
  /** One of the texts as it is drawn now. */
  sample: { text: string; font: { family: string; style: string }; now: Shape } | null;
  unsure: number;
  missing: { texts: number; fonts: string[] };
};

export type Result = {
  mode: Mode;
  changed: number;
  textStyles: number;
  variables: number;
  /** Already right when its turn came: it followed its component. */
  followed: number;
  instances: number;
  left: number;
  failed: number;
  list: Listed[];
  stopped: boolean;
  /** A style changed while redrawing, so it stopped at once. */
  broken: boolean;
  saved: boolean;
};

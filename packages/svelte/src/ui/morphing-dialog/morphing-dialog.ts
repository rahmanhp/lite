import type { Snippet } from "svelte";
import { cubicOut } from "svelte/easing";
import type { HTMLAttributes, HTMLButtonAttributes } from "svelte/elements";
import type { TransitionConfig } from "svelte/transition";
import { createContext } from "@/lib/context";

/** The card and its named parts: where the dialog and its parts come from, and go back to. */
type Card = { element: HTMLElement | null; parts: Map<string, HTMLElement>; open: boolean };

export const Morph = createContext<Card>({ element: null, parts: new Map(), open: false });
/** The dialog, for the parts inside it. In the card it is undefined. */
export const InDialog = createContext<(() => HTMLElement | null) | undefined>(undefined);

export type MorphingDialogProps = {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: Snippet;
};

export type MorphingDialogTriggerProps = HTMLButtonAttributes;

export type MorphingDialogPartProps = HTMLAttributes<HTMLDivElement> & { name: string };

export type MorphingDialogContentProps = HTMLAttributes<HTMLDivElement> & {
  /** Names the × button. */
  closeLabel?: string;
};

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const DURATION = 380;

/** The dialog starts at the place and size of the card, and shows more of itself on the way to its own place. */
export function grow(element: HTMLElement, { card }: { card: HTMLElement | null }): TransitionConfig {
  if (!card || calm()) return { duration: 150, css: (t) => `opacity: ${t}` };
  const [from, to] = [card.getBoundingClientRect(), element.getBoundingClientRect()];
  const [x, y] = [from.left - to.left, from.top - to.top];
  const [right, bottom] = [Math.max(to.width - from.width, 0), Math.max(to.height - from.height, 0)];
  return {
    duration: DURATION,
    easing: cubicOut,
    css: (_, u) =>
      `transform: translate(${x * u}px, ${y * u}px); clip-path: inset(0 ${right * u}px ${bottom * u}px 0 round 12px); overflow: hidden`,
  };
}

/** A part goes from its place in the card to its place in the dialog, while the dialog itself moves too. */
export function follow(
  element: HTMLElement,
  { card, part, dialog }: { card: HTMLElement | null; part?: HTMLElement; dialog: HTMLElement | null },
): TransitionConfig {
  if (!card || !part || !dialog || calm()) return { duration: 0 };
  const box = (inner: HTMLElement, outer: HTMLElement) => {
    const [a, b] = [inner.getBoundingClientRect(), outer.getBoundingClientRect()];
    return { x: a.left - b.left, y: a.top - b.top, width: a.width, height: a.height };
  };
  const [from, to] = [box(part, card), box(element, dialog)];
  const [width, height] = [from.width / (to.width || 1), from.height / (to.height || 1)];
  return {
    duration: DURATION,
    easing: cubicOut,
    css: (_, u) =>
      `transform-origin: 0 0; transform: translate(${(from.x - to.x) * u}px, ${(from.y - to.y) * u}px) scale(${1 + (width - 1) * u}, ${1 + (height - 1) * u})`,
  };
}

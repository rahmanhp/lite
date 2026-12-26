import { CheckCircleStrokeIcon, WarningStrokeIcon } from "@liteds/icons-svelte";
import { cva, type VariantProps } from "class-variance-authority";
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import type { WithRef } from "@/lib/node";
import { createContext } from "@/lib/context";

/** Figma `Web / Toast`: Default, Success, Danger; `bg` card with `line` border and Elevation/lg. */
export const toastVariants = cva(
  "flex w-full items-start gap-3 rounded-lg border border-line bg-bg px-4 py-3 shadow-lg data-[state=closed]:animate-toast-out data-[state=open]:animate-toast-in data-[swipe=end]:animate-toast-out [&>svg]:size-5 [&>svg]:shrink-0",
  {
    variants: {
      tone: {
        default: "",
        success: "[&>svg]:text-success",
        danger: "[&>svg]:text-danger",
      },
    },
    defaultVariants: { tone: "default" },
  },
);

export const ICONS = { default: null, success: CheckCircleStrokeIcon, danger: WarningStrokeIcon } as const;

export type ToastProviderProps = {
  /** What screen readers call a toast, before its text. */
  label?: string;
  /** Milliseconds a toast stays. `Infinity` keeps it until someone closes it. */
  duration?: number;
  children?: Snippet;
};

export type ToastProps = WithRef<HTMLAttributes<HTMLLIElement>, "li"> &
  VariantProps<typeof toastVariants> & {
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    /** Milliseconds this toast stays, instead of the time of the provider. */
    duration?: number;
  };

type Toasts = {
  label: string;
  duration: number;
  /** A pointer or the focus is on the toasts, or the window is in the background: their time stands still. */
  paused: boolean;
  viewport: HTMLElement | null;
  /** How many are open. Without one, the place for them lets every press through. */
  count: number;
};

export const ToastsContext = createContext<Toasts>({ label: "Notification", duration: 5000, paused: false, viewport: null, count: 0 });
export const CloseContext = createContext<() => void>(() => {});

/** What screen readers hear: the text of the toast, with the words of `altText` in place of the action. */
export function spoken(node: Node): string[] {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent?.trim() ? [node.textContent.trim()] : [];
  if (!(node instanceof HTMLElement) || node.hidden || node.ariaHidden === "true" || node.hasAttribute("data-toast-close")) return [];
  if (node.dataset.toastAltText !== undefined) return [node.dataset.toastAltText];
  return [...node.childNodes].flatMap(spoken);
}

import type { ComponentProps, Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import { IconButton } from "../icon-button";

export type CodeBlockProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
  code: string;
  /** Header text such as a file name or "terminal"; leave it out for Header=Off. */
  title?: string;
  copyLabel: string;
  /** Announced and shown on the button for a moment after copying. */
  copiedLabel: string;
  /** Highlighted code (colored spans made at build time); the plain `code` is shown when it is left out. */
  children?: Snippet;
  /** Set to false when a copy button for the same code sits elsewhere, such as the header of a block frame. */
  copyButton?: boolean;
};

export type CopyButtonProps = Omit<ComponentProps<typeof IconButton>, "onClick" | "children" | "aria-label"> & {
  text: string;
  label: string;
  copiedLabel: string;
};

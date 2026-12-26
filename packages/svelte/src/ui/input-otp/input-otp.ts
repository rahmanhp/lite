import type { PinInput, PinInputRootSnippetProps } from "bits-ui";
import type { Snippet } from "svelte";
import { createContext } from "@/lib/context";

export type InputOTPProps = Omit<PinInput.RootProps, "children" | "maxlength" | "class"> & {
  /** How many digits the code has. */
  maxlength: number;
  defaultValue?: string;
  /** Every slot is filled in. */
  onComplete?: (value: string) => void;
  /** Classes for the row of slots. */
  class?: string;
  children?: Snippet;
};

export const SlotsContext = createContext<PinInputRootSnippetProps["cells"]>([]);

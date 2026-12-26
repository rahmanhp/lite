import { Label as LabelPrimitive } from "bits-ui";
import type { RenderNode } from "@/lib/node";

export type LabelProps = LabelPrimitive.RootProps & {
  /** Adds a `danger` asterisk (hidden from screen readers: mark the control `required` too). */
  required?: boolean;
  /** Muted text after the label, such as "(optional)". */
  hint?: RenderNode;
};

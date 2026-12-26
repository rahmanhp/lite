import type { Accordion as AccordionPrimitive } from "bits-ui";

type RootProps = Omit<AccordionPrimitive.RootProps, "type" | "value" | "onValueChange">;

type SingleProps<T extends string> = {
  type: "single";
  value?: T | "";
  /** What is chosen at first. */
  defaultValue?: T | "";
  onValueChange?: (value: T | "") => void;
  /** Lets the open item close too. */
  collapsible?: boolean;
};

type MultipleProps<T extends string> = {
  type: "multiple";
  value?: T[];
  /** What is chosen at first. */
  defaultValue?: T[];
  onValueChange?: (value: T[]) => void;
  collapsible?: undefined;
};

export type AccordionProps<T extends string = string> = RootProps & (SingleProps<T> | MultipleProps<T>);

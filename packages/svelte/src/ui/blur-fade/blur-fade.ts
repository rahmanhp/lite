import type { HTMLAttributes } from "svelte/elements";

export const FROM = { up: "translate-y-3", down: "-translate-y-3", left: "translate-x-3", right: "-translate-x-3", none: "" };

export type BlurFadeProps = Omit<HTMLAttributes<HTMLDivElement>, "ref"> & {
  /** Milliseconds to wait. Count up in a group: 0, 80, 160… */
  delay?: number;
  /** The way it moves while it comes in. */
  direction?: keyof typeof FROM;
  /** Comes in again every time it gets on the screen. */
  repeat?: boolean;
};

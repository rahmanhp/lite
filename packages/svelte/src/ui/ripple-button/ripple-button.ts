import type { ButtonProps } from "../button";

export type RippleButtonProps = Omit<ButtonProps, "asChild">;

export type Ripple = { id: number; x: number; y: number; size: number };

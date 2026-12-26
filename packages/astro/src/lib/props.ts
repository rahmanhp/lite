import type { ComponentProps as PreactProps, CSSProperties, JSX } from "preact/compat";

type SignalLike = { value: unknown; peek: () => unknown; subscribe: (...args: never[]) => unknown };
/** Preact ties `role` and `type` to each other and to the element, which props that are passed on can't show. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Open = { role?: any; type?: any };
type Plain<T> = { [Name in keyof T as Name extends keyof Open ? never : Name]: Name extends "style" ? CSSProperties : Exclude<T[Name], SignalLike> } & Pick<Open, keyof T & keyof Open>;
/** The props of an element or a component in the Preact parts, with plain values only (no signals), as in React. */
export type ComponentProps<T> = T extends keyof JSX.IntrinsicElements ? Plain<PreactProps<T>> : T extends (props: infer P) => unknown ? P : never;

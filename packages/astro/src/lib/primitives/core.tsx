/** @jsxImportSource preact */
import {
  Children,
  cloneElement,
  createContext,
  Fragment,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect as usePreactLayoutEffect,
  useRef,
  useState,
  type ComponentProps as PreactProps,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
  type Ref,
  type JSX,
} from "preact/compat";
import { h } from "preact";
import { emit, LAYER_STYLE, openLayer, type LayerOptions, type Placement } from "@/lib/browser";

/**
 * The headless parts under the Preact components: Dialog, Popover, Menu, Select… with the names and props people know from
 * Radix, on the same browser code as the `.astro` components (`@/lib/browser`).
 */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;

export const useLayoutEffect = typeof window === "undefined" ? useEffect : usePreactLayoutEffect;


export function setRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") ref(value);
  else if (ref) (ref as { current: T | null }).current = value;
}
export function useRefs<T>(...refs: (Ref<T> | undefined)[]) {
  const latest = useRef(refs);
  latest.current = refs;
  return useCallback((value: T | null) => latest.current.forEach((ref) => setRef(ref, value)), []);
}

/** A value kept by the parent or by the part itself. */
export function useValue<T>(value: T | undefined, initial: T, onChange?: (value: T) => void) {
  const [inner, setInner] = useState(initial);
  const shown = value === undefined ? inner : value;
  const set = (next: T) => {
    if (Object.is(next, shown)) return;
    setInner(() => next);
    onChange?.(next);
  };
  return [shown, set] as const;
}

/** Runs the handler of the caller first; `preventDefault` there stops ours. */
export const both =
  <E extends { defaultPrevented?: boolean }>(theirs: ((event: E) => unknown) | undefined, ours: (event: E) => unknown) =>
  (event: E) => {
    theirs?.(event);
    if (!event.defaultPrevented) ours(event);
  };

// ---------------------------------------------------------------------------------------------------------- slot

/** Marks which child becomes the element when a part with `asChild` also adds children of its own. */
export function Slottable({ children }: { children?: ReactNode }) {
  return <>{children}</>;
}

function mergeProps(slot: Any, child: Any) {
  const out = { ...slot, ...child };
  for (const name of Object.keys(slot)) {
    const [a, b] = [slot[name], child[name]];
    if (/^on[A-Z]/.test(name) && a && b)
      out[name] = (...args: unknown[]) => {
        b(...args);
        a(...args);
      };
    else if (name === "style" && a && b) out[name] = { ...a, ...b };
    else if (name === "className") out[name] = [a, b, child.class].filter(Boolean).join(" ");
    else if (b === undefined) out[name] = a;
  }
  delete out.class;
  return out;
}

/** Gives its props to its only child instead of rendering an element. */
export function Slot({ children, ref, ...props }: Any) {
  const all = Children.toArray(children) as ReactElement<Any>[];
  const at = all.findIndex((child) => isValidElement(child) && child.type === Slottable);
  const target = (at < 0 ? (all.length === 1 ? all[0] : all.find((child) => isValidElement(child))) : (all[at].props as Any).children) as ReactElement<Any>;
  const theirs = isValidElement(target) ? ((target.props as Any).ref ?? (target as Any).ref) : undefined;
  const refs = useRefs(ref, theirs);
  if (!isValidElement(target)) return null;
  const { children: own, ref: _, ...childProps } = target.props as Any;
  const merged = { ...mergeProps(props, childProps), ref: refs };
  return at < 0 ? cloneElement(target, merged) : cloneElement(target, merged, ...all.map((child, i) => (i === at ? own : child)));
}

/** An element, or the child in its place with `asChild`. */
export function El({ as = "div", asChild, ...props }: Any) {
  return h(asChild ? (Slot as Any) : as, props);
}

export type Props<T extends string> = (T extends keyof JSX.IntrinsicElements ? PreactProps<T> : Any) & { asChild?: boolean };

// --------------------------------------------------------------------------------------------------------- layers

/** Keeps a part in the page until its closing animation is over. */
export function usePresence(open: boolean, ref: { current: HTMLElement | null }) {
  const [present, setPresent] = useState(open);
  if (open && !present) setPresent(true);
  return { present: open || present, gone: () => ref && setPresent(false) };
}

const layerStyle = Object.fromEntries(LAYER_STYLE.split(";").map((rule) => rule.split(":"))) as CSSProperties;

export type LayerProps = {
  open: boolean;
  /** Other parts of the layer, before the panel: the scrim of a dialog. */
  behind?: ReactNode;
  forceMount?: boolean;
  modal?: boolean;
  anchor?: () => Element | { getBoundingClientRect: () => DOMRect } | null | undefined;
  placement?: Placement;
  onClose: () => void;
  inside?: LayerOptions["inside"];
  onOpenAutoFocus?: (event: Event) => void;
  onCloseAutoFocus?: (event: Event) => void;
  onEscapeKeyDown?: (event: Event) => void;
  onPointerDownOutside?: (event: Event) => void;
  onInteractOutside?: (event: Event) => void;
  /** Leaves the focus where it is, such as for a tooltip. */
  passive?: boolean;
  panel: (ref: (element: HTMLElement | null) => void) => ReactNode;
  /** After the panel is on the screen. */
  onOpened?: (content: HTMLElement) => void | (() => void);
};

/** An event the caller can stop, with the element it is about. */
const ask = (handler: ((event: Event) => void) | undefined, name: string, target?: EventTarget | null) => {
  const event = new CustomEvent(name, { cancelable: true });
  if (target) Object.defineProperty(event, "target", { value: target });
  handler?.(event);
  return !event.defaultPrevented;
};

/** A panel above the page: open, placed, focused, and closed with Escape or a press outside. */
export function Layer(props: LayerProps) {
  const layer = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLElement | null>(null);
  const latest = useRef(props);
  latest.current = props;
  const { open, modal } = props;
  const { present, gone } = usePresence(open, content);
  const setContent = useCallback((element: HTMLElement | null) => void (content.current = element ?? content.current), []);

  useLayoutEffect(() => {
    if (!open || !layer.current || !content.current) return;
    const p = latest.current;
    const before = document.activeElement as HTMLElement | null;
    const moves = !p.passive && ask(p.onOpenAutoFocus, "openAutoFocus");
    const close = openLayer(layer.current, content.current, {
      anchor: p.anchor?.(),
      placement: p.placement,
      modal,
      focus: moves ? undefined : false,
      restore: false,
      inside: (target) => latest.current.inside?.(target) ?? false,
      onDismiss: p.passive
        ? undefined
        : (reason, event) => {
            const now = latest.current;
            const ok =
              reason === "escape"
                ? ask(now.onEscapeKeyDown, "escapeKeyDown", event.target)
                : ask(now.onPointerDownOutside, "pointerDownOutside", event.target) && ask(now.onInteractOutside, "interactOutside", event.target);
            if (ok) now.onClose();
          },
    });
    const stop = p.onOpened?.(content.current);
    const element = layer.current;
    return () => {
      stop?.();
      const at = document.activeElement;
      const holds = !at || at === document.body || element.contains(at);
      close(gone, !element.isConnected);
      if (latest.current.passive || !ask(latest.current.onCloseAutoFocus, "closeAutoFocus")) return;
      if (holds && before?.isConnected) before.focus({ preventScroll: true });
    };
  }, [open, modal]);

  if (!present && !props.forceMount) return null;
  return (
    <div ref={layer} popover="manual" data-liteds-layer="" style={layerStyle}>
      {props.behind}
      {props.panel(setContent)}
    </div>
  );
}

export { useId } from "@/lib/id";
export { createContext, emit, Fragment, useContext, useEffect, useRef, useState };
export type { Placement, ReactNode };

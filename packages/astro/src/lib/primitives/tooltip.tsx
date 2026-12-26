/** @jsxImportSource preact */
import { both, createContext, El, Layer, useContext, useEffect, useId, useRef, useRefs, useValue, type Placement, type Props, type ReactNode } from "./core";

export { Arrow } from "./popover";

const Delay = createContext({ open: 700, skip: 300, last: { current: 0 } });
const Context = createContext<{ open: boolean; instant: { current: boolean }; id: string; trigger: { current: HTMLElement | null }; show: (now: boolean) => void; hide: () => void; keep: () => void }>(null!);

export type ProviderProps = { delayDuration?: number; skipDelayDuration?: number; children?: ReactNode };
export function Provider({ delayDuration = 700, skipDelayDuration = 300, children }: ProviderProps) {
  const last = useRef(0);
  return <Delay.Provider value={{ open: delayDuration, skip: skipDelayDuration, last }}>{children}</Delay.Provider>;
}
export type RootProps = { open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void; delayDuration?: number; children?: ReactNode };
export function Root({ open: openProp, defaultOpen = false, onOpenChange, delayDuration, children }: RootProps) {
  const delay = useContext(Delay);
  const [open, setOpen] = useValue(openProp, defaultOpen, onOpenChange);
  const id = useId();
  const trigger = useRef<HTMLElement>(null);
  const instant = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const set = useRef(setOpen);
  set.current = setOpen;
  useEffect(() => () => clearTimeout(timer.current), []);
  const show = (now: boolean) => {
    clearTimeout(timer.current);
    instant.current = now || Date.now() - delay.last.current < delay.skip;
    if (instant.current) set.current(true);
    else timer.current = setTimeout(() => set.current(true), delayDuration ?? delay.open);
  };
  const hide = () => {
    clearTimeout(timer.current);
    // A moment to move the pointer from the trigger onto the tooltip.
    timer.current = setTimeout(() => {
      delay.last.current = Date.now();
      set.current(false);
    }, 80);
  };
  const keep = () => clearTimeout(timer.current);
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && set.current(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);
  return <Context.Provider value={{ open, instant, id, trigger, show, hide, keep }}>{children}</Context.Provider>;
}
export function Trigger({ ref, onPointerEnter, onPointerLeave, onPointerDown, onFocus, onBlur, ...props }: Props<"button">) {
  const { open, instant, id, trigger, show, hide } = useContext(Context);
  const pressed = useRef(false);
  const refs = useRefs(ref as never, trigger as never);
  return (
    <El
      as="button"
      type={props.asChild ? undefined : "button"}
      aria-describedby={open ? id : undefined}
      data-state={open ? (instant.current ? "instant-open" : "delayed-open") : "closed"}
      {...props}
      ref={refs}
      onPointerEnter={both(onPointerEnter as never, (event: PointerEvent) => event.pointerType !== "touch" && show(false))}
      onPointerLeave={both(onPointerLeave as never, hide)}
      onPointerDown={both(onPointerDown as never, () => {
        pressed.current = true;
        setTimeout(() => (pressed.current = false));
        hide();
      })}
      onFocus={both(onFocus as never, () => !pressed.current && show(true))}
      onBlur={both(onBlur as never, hide)}
    />
  );
}
export function Portal({ children }: { children?: ReactNode }) {
  return <>{children}</>;
}
export function Content({ side = "top", align, sideOffset, alignOffset, collisionPadding, avoidCollisions, children, role: _, ...props }: Props<"div"> & Placement) {
  const { open, instant, id, trigger, hide, keep } = useContext(Context);
  return (
    <Layer
      open={open}
      passive
      anchor={() => trigger.current}
      placement={{ side, align, sideOffset, alignOffset, collisionPadding, avoidCollisions }}
      onClose={hide}
      panel={(setContent) => (
        <El {...props} id={id} role="tooltip" data-state={open ? (instant.current ? "instant-open" : "delayed-open") : "closed"} ref={setContent} onPointerEnter={keep} onPointerLeave={hide}>
          {children}
        </El>
      )}
    />
  );
}

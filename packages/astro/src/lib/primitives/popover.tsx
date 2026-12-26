/** @jsxImportSource preact */
import { both, createContext, El, Layer, useContext, useId, useRef, useRefs, useValue, type LayerProps, type Placement, type Props, type ReactNode } from "./core";

type State = {
  open: boolean;
  setOpen: (open: boolean) => void;
  modal: boolean;
  id: string;
  trigger: { current: HTMLElement | null };
  anchor: { current: HTMLElement | null };
};
const Context = createContext<State>(null!);

export type RootProps = { open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void; modal?: boolean; children?: ReactNode };
export function Root({ open: openProp, defaultOpen = false, onOpenChange, modal = false, children }: RootProps) {
  const [open, setOpen] = useValue(openProp, defaultOpen, onOpenChange);
  const id = useId();
  const trigger = useRef<HTMLElement>(null);
  const anchor = useRef<HTMLElement>(null);
  return <Context.Provider value={{ open, setOpen, modal, id, trigger, anchor }}>{children}</Context.Provider>;
}
export function Trigger({ onClick, ref, ...props }: Props<"button">) {
  const { open, setOpen, id, trigger } = useContext(Context);
  const refs = useRefs(ref as never, trigger as never);
  return (
    <El as="button" type="button" aria-haspopup="dialog" aria-expanded={open} aria-controls={id} data-state={open ? "open" : "closed"} {...props} ref={refs} onClick={both(onClick, () => setOpen(!open))} />
  );
}
export function Anchor({ ref, ...props }: Props<"div">) {
  return <El {...props} ref={useRefs(ref as never, useContext(Context).anchor as never)} />;
}
export function Close({ onClick, ...props }: Props<"button">) {
  const { setOpen } = useContext(Context);
  return <El as="button" type="button" {...props} onClick={both(onClick, () => setOpen(false))} />;
}
export function Portal({ children }: { children?: ReactNode; forceMount?: boolean }) {
  return <>{children}</>;
}
export type ContentProps = Props<"div"> &
  Placement &
  Pick<LayerProps, "onOpenAutoFocus" | "onCloseAutoFocus" | "onEscapeKeyDown" | "onPointerDownOutside" | "onInteractOutside" | "forceMount">;
export function Content(all: ContentProps) {
  const { onOpenAutoFocus, onCloseAutoFocus, onEscapeKeyDown, onPointerDownOutside, onInteractOutside, forceMount, side, align, sideOffset, alignOffset, collisionPadding, avoidCollisions, ref, ...props } = all;
  const { open, setOpen, modal, id, trigger, anchor } = useContext(Context);
  const own = useRefs(ref as never);
  return (
    <Layer
      open={open}
      forceMount={forceMount}
      modal={modal}
      anchor={() => anchor.current ?? trigger.current}
      placement={{ side, align, sideOffset, alignOffset, collisionPadding, avoidCollisions }}
      inside={(target) => trigger.current?.contains(target) ?? false}
      onClose={() => setOpen(false)}
      onOpenAutoFocus={onOpenAutoFocus}
      onCloseAutoFocus={onCloseAutoFocus}
      onEscapeKeyDown={onEscapeKeyDown}
      onPointerDownOutside={onPointerDownOutside}
      onInteractOutside={onInteractOutside}
      panel={(setContent) => (
        <El
          role="dialog"
          id={id}
          tabIndex={-1}
          data-state={open ? "open" : "closed"}
          {...props}
          ref={(element: HTMLElement | null) => {
            setContent(element);
            own(element as never);
          }}
        />
      )}
    />
  );
}
/** The small triangle that points at the trigger. */
export function Arrow({ width = 10, height = 5, ...props }: Props<"svg"> & { width?: number; height?: number }) {
  return (
    <span data-liteds-arrow="" style={{ display: "block", width, height, lineHeight: 0 }}>
      <svg width={width} height={height} viewBox="0 0 30 10" preserveAspectRatio="none" style={{ display: "block" }} {...(props as object)}>
        <polygon points="0,0 30,0 15,10" />
      </svg>
    </span>
  );
}

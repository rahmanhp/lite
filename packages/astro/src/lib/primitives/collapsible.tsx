/** @jsxImportSource preact */
import { setCollapsed } from "@/lib/browser";
import { both, createContext, El, useContext, useId, useLayoutEffect, useRef, useRefs, useState, useValue, type Props } from "./core";

type State = { open: boolean; setOpen: (open: boolean) => void; id: string; disabled?: boolean };
const Context = createContext<State>(null!);
const stateOf = (open: boolean) => (open ? "open" : "closed");

export type RootProps = Props<"div"> & { open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void; disabled?: boolean };
export function Root({ open: openProp, defaultOpen = false, onOpenChange, disabled, ...props }: RootProps) {
  const [open, setOpen] = useValue(openProp, defaultOpen, onOpenChange);
  return (
    <Context.Provider value={{ open, setOpen, id: useId(), disabled }}>
      <El data-state={stateOf(open)} data-disabled={disabled ? "" : undefined} {...props} />
    </Context.Provider>
  );
}
export function Trigger({ onClick, ...props }: Props<"button">) {
  const { open, setOpen, id, disabled } = useContext(Context);
  return (
    <El
      as="button"
      type="button"
      aria-controls={id}
      aria-expanded={open}
      data-state={stateOf(open)}
      data-disabled={disabled ? "" : undefined}
      disabled={disabled}
      {...props}
      onClick={both(onClick, () => setOpen(!open))}
    />
  );
}
export function Content(props: Props<"div"> & { forceMount?: boolean }) {
  const { open, id } = useContext(Context);
  return <Fold open={open} id={id} {...props} />;
}

/** A part that opens with an animated height, and holds nothing once it is closed. */
export function Fold({ open, ref, children, forceMount: _, ...props }: Props<"div"> & { open: boolean; forceMount?: boolean }) {
  const element = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(open);
  const first = useRef(true);
  if (open && !shown) setShown(true);
  useLayoutEffect(() => {
    if (first.current) return void (first.current = false);
    const content = element.current;
    if (!content) return;
    setCollapsed(content, open);
    if (open) return;
    const watch = new MutationObserver(() => {
      if (!content.hidden) return;
      watch.disconnect();
      setShown(false);
    });
    if (content.hidden) setShown(false);
    else watch.observe(content, { attributes: true, attributeFilter: ["hidden"] });
    return () => watch.disconnect();
  }, [open]);
  return (
    <El data-state={stateOf(open)} hidden={!(open || shown)} {...props} ref={useRefs(ref as never, element as never)}>
      {open || shown ? children : null}
    </El>
  );
}

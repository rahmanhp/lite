/** @jsxImportSource preact */
import { roving } from "@/lib/browser";
import { Fold } from "./collapsible";
import { both, createContext, El, useContext, useEffect, useId, useRef, useRefs, useValue, type Props } from "./core";

type State = { open: string[]; toggle: (value: string) => void; orientation: "vertical" | "horizontal"; disabled?: boolean; locked: boolean };
const Context = createContext<State>(null!);
const Item_ = createContext<{ value: string; open: boolean; id: string; disabled?: boolean }>(null!);
const stateOf = (open: boolean) => (open ? "open" : "closed");

export type RootProps = Omit<Props<"div">, "value" | "defaultValue"> & { orientation?: "vertical" | "horizontal"; disabled?: boolean } & (
    | { type: "single"; collapsible?: boolean; value?: string; defaultValue?: string; onValueChange?: (value: string) => void }
    | { type: "multiple"; collapsible?: never; value?: string[]; defaultValue?: string[]; onValueChange?: (value: string[]) => void }
  );
export function Root({ type, collapsible = false, value, defaultValue, onValueChange, orientation = "vertical", disabled, ref, ...props }: RootProps) {
  const list = (v: string | string[] | undefined) => (v === undefined ? undefined : Array.isArray(v) ? v : v ? [v] : []);
  const [open, setOpen] = useValue<string[]>(list(value), list(defaultValue) ?? [], (next) =>
    type === "single" ? (onValueChange as (value: string) => void)?.(next[0] ?? "") : (onValueChange as (value: string[]) => void)?.(next),
  );
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!root.current) return;
    const triggers = root.current;
    return roving(triggers, "[data-liteds-accordion-trigger]", { orientation, tab: false });
  }, [orientation]);
  const toggle = (item: string) => {
    if (type === "multiple") setOpen(open.includes(item) ? open.filter((other) => other !== item) : [...open, item]);
    else if (!open.includes(item)) setOpen([item]);
    else if (collapsible) setOpen([]);
  };
  return (
    <Context.Provider value={{ open, toggle, orientation, disabled, locked: type === "single" && !collapsible }}>
      <El data-orientation={orientation} {...props} ref={useRefs(ref as never, root as never)} />
    </Context.Provider>
  );
}
export function Item({ value, disabled: own, ...props }: Omit<Props<"div">, "value"> & { value: string; disabled?: boolean }) {
  const root = useContext(Context);
  const open = root.open.includes(value);
  const disabled = own ?? root.disabled;
  return (
    <Item_.Provider value={{ value, open, id: useId(), disabled }}>
      <El data-state={stateOf(open)} data-disabled={disabled ? "" : undefined} data-orientation={root.orientation} {...props} />
    </Item_.Provider>
  );
}
export function Header(props: Props<"h3">) {
  const { open, disabled } = useContext(Item_);
  return <El as="h3" data-orientation={useContext(Context).orientation} data-state={stateOf(open)} data-disabled={disabled ? "" : undefined} {...props} />;
}
export function Trigger({ onClick, ...props }: Props<"button">) {
  const { value, open, id, disabled } = useContext(Item_);
  const { toggle, orientation, locked } = useContext(Context);
  return (
    <El
      as="button"
      type="button"
      data-liteds-accordion-trigger=""
      aria-controls={id}
      aria-expanded={open}
      aria-disabled={(open && locked) || undefined}
      data-state={stateOf(open)}
      data-disabled={disabled ? "" : undefined}
      disabled={disabled}
      data-orientation={orientation}
      id={`${id}-trigger`}
      {...props}
      onClick={both(onClick, () => toggle(value))}
    />
  );
}
export function Content({ style, ...props }: Props<"div">) {
  const { open, id } = useContext(Item_);
  return <Fold open={open} role="region" id={id} aria-labelledby={`${id}-trigger`} data-orientation={useContext(Context).orientation} {...props} style={style as never} />;
}

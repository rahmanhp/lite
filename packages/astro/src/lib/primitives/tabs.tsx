/** @jsxImportSource preact */
import { roving } from "@/lib/browser";
import { both, createContext, El, useContext, useEffect, useId, useRef, useRefs, useValue, type Props } from "./core";

type State = { value: string; setValue: (value: string) => void; id: string; orientation: "horizontal" | "vertical" };
const Context = createContext<State>(null!);

export type RootProps = Omit<Props<"div">, "value" | "defaultValue"> & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  orientation?: "horizontal" | "vertical";
  activationMode?: "automatic" | "manual";
};
export function Root({ value: valueProp, defaultValue = "", onValueChange, orientation = "horizontal", activationMode: _, ...props }: RootProps) {
  const [value, setValue] = useValue(valueProp, defaultValue, onValueChange);
  return (
    <Context.Provider value={{ value, setValue, id: useId(), orientation }}>
      <El data-orientation={orientation} {...props} />
    </Context.Provider>
  );
}
export function List({ loop = true, ref, ...props }: Props<"div"> & { loop?: boolean }) {
  const { orientation } = useContext(Context);
  const list = useRef<HTMLElement>(null);
  // Radix chooses a tab when it gets the focus.
  useEffect(() => (list.current ? roving(list.current, "[role=tab]", { orientation, loop, onMove: (tab) => tab.click() }) : undefined), [orientation, loop]);
  return <El role="tablist" tabIndex={-1} aria-orientation={orientation} data-orientation={orientation} {...props} style={{ outline: "none", ...(props.style as object) }} ref={useRefs(ref as never, list as never)} />;
}
export function Trigger({ value, disabled, onClick, onMouseDown, ...props }: Omit<Props<"button">, "value"> & { value: string }) {
  const { value: current, setValue, id, orientation } = useContext(Context);
  const active = current === value;
  return (
    <El
      as="button"
      type="button"
      role="tab"
      aria-selected={active}
      aria-controls={`${id}-content-${value}`}
      data-state={active ? "active" : "inactive"}
      data-disabled={disabled ? "" : undefined}
      disabled={disabled}
      id={`${id}-trigger-${value}`}
      data-orientation={orientation}
      tabIndex={active ? 0 : -1}
      {...props}
      onClick={both(onClick, () => setValue(value))}
    />
  );
}
export function Content({ value, forceMount, children, ...props }: Omit<Props<"div">, "value"> & { value: string; forceMount?: boolean }) {
  const { value: current, id, orientation } = useContext(Context);
  const active = current === value;
  // The tab that is open from the start doesn't come in with an animation.
  const first = useRef(active);
  useEffect(() => {
    const frame = requestAnimationFrame(() => (first.current = false));
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <El
      data-state={active ? "active" : "inactive"}
      data-orientation={orientation}
      role="tabpanel"
      aria-labelledby={`${id}-trigger-${value}`}
      hidden={!active}
      id={`${id}-content-${value}`}
      tabIndex={0}
      {...props}
      style={first.current ? { animationDuration: "0s", ...(props.style as object) } : props.style}
    >
      {active || forceMount ? children : null}
    </El>
  );
}

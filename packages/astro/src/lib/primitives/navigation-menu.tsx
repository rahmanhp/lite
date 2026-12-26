/** @jsxImportSource preact */
import { roving } from "@/lib/browser";
import { both, createContext, El, useContext, useEffect, useId, useLayoutEffect, useRef, useRefs, useState, useValue, type Props, type ReactNode } from "./core";

type State = { value: string; show: (value: string, now?: boolean) => void; hide: (now?: boolean) => void; keep: () => void; id: string; contents: Map<string, ReactNode>; root: { current: HTMLElement | null } };
const Context = createContext<State>(null!);
const ItemValue = createContext("");

export type RootProps = Omit<Props<"nav">, "value" | "defaultValue"> & { value?: string; defaultValue?: string; onValueChange?: (value: string) => void; delayDuration?: number };
export function Root({ value: prop, defaultValue = "", onValueChange, delayDuration = 200, ref, ...props }: RootProps) {
  const [value, setValue] = useValue(prop, defaultValue, onValueChange);
  const root = useRef<HTMLElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const contents = useRef(new Map<string, ReactNode>()).current;
  const set = useRef(setValue);
  set.current = setValue;
  const later = (next: string, now?: boolean) => {
    clearTimeout(timer.current);
    if (now) set.current(next);
    else timer.current = setTimeout(() => set.current(next), next && value ? 0 : delayDuration);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!value) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      root.current?.querySelector<HTMLElement>("[aria-expanded=true]")?.focus();
      set.current("");
    };
    const onPress = (event: PointerEvent) => !root.current?.contains(event.target as Node) && set.current("");
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPress);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPress);
    };
  }, [value]);
  const state: State = { value, show: later, hide: (now) => later("", now), keep: () => clearTimeout(timer.current), id: useId(), contents, root };
  return (
    <Context.Provider value={state}>
      <El as="nav" aria-label="Main" data-orientation="horizontal" {...props} ref={useRefs(ref as never, root as never)} />
    </Context.Provider>
  );
}
export function List({ ref, ...props }: Props<"ul">) {
  const list = useRef<HTMLElement>(null);
  useEffect(() => (list.current ? roving(list.current, "[data-liteds-nav]", { orientation: "horizontal", loop: false }) : undefined), []);
  return (
    <div style={{ position: "relative" }}>
      <El as="ul" data-orientation="horizontal" {...props} ref={useRefs(ref as never, list as never)} />
    </div>
  );
}
export function Item({ value, ...props }: Props<"li"> & { value?: string }) {
  const id = useId();
  return (
    <ItemValue.Provider value={value ?? id}>
      <El as="li" {...props} />
    </ItemValue.Provider>
  );
}
const mouse = (run: () => void) => (event: PointerEvent) => event.pointerType === "mouse" && run();
export function Trigger({ onClick, ...props }: Props<"button">) {
  const { value, show, hide, id } = useContext(Context);
  const own = useContext(ItemValue);
  const open = value === own;
  const at = useRef(0);
  return (
    <El
      as="button"
      type="button"
      data-liteds-nav=""
      id={`${id}-trigger-${own}`}
      data-state={open ? "open" : "closed"}
      aria-expanded={open}
      aria-controls={`${id}-content-${own}`}
      {...props}
      onPointerEnter={mouse(() => {
        at.current = Date.now();
        show(own);
      })}
      onPointerLeave={mouse(() => hide())}
      onClick={both(onClick, () => {
        // The pointer just opened it: a click then keeps it open.
        if (open && Date.now() - at.current < 400) return;
        if (open) hide(true);
        else show(own, true);
      })}
    />
  );
}
/** Drawn in the Viewport, so the panel can change its size from one menu to the next. */
export function Content(props: Props<"div">) {
  const { contents, id } = useContext(Context);
  const own = useContext(ItemValue);
  contents.set(own, <El id={`${id}-content-${own}`} aria-labelledby={`${id}-trigger-${own}`} data-orientation="horizontal" {...props} />);
  return null;
}
export function Viewport({ style, ...props }: Props<"div">) {
  const { value, contents, keep, hide } = useContext(Context);
  const [last, setLast] = useState(value);
  const [size, setSize] = useState<{ width: number; height: number }>();
  const inner = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLElement>(null);
  if (value && value !== last) setLast(value);
  useLayoutEffect(() => {
    if (!value) {
      const running = panel.current?.getAnimations?.() ?? [];
      void Promise.allSettled(running.map((animation) => animation.finished)).then(() => setLast((now) => (value ? now : "")));
      return;
    }
    const box = inner.current?.firstElementChild as HTMLElement | null;
    if (box) setSize({ width: box.offsetWidth, height: box.offsetHeight });
  }, [value, last]);
  const shown = value || last;
  if (!shown) return null;
  const vars = size ? { "--radix-navigation-menu-viewport-width": `${size.width}px`, "--radix-navigation-menu-viewport-height": `${size.height}px` } : {};
  return (
    <El
      data-state={value ? "open" : "closed"}
      data-orientation="horizontal"
      {...props}
      ref={panel}
      style={{ ...vars, ...(style as object) }}
      onPointerEnter={keep}
      onPointerLeave={mouse(() => hide())}
      onClick={(event: MouseEvent) => (event.target as Element).closest("a[href]") && hide(true)}
    >
      <div ref={inner} key={shown}>
        {contents.get(shown)}
      </div>
    </El>
  );
}
export function Link({ active, onSelect: _, ...props }: Omit<Props<"a">, "onSelect"> & { active?: boolean; onSelect?: (event: Event) => void }) {
  return <El as="a" data-active={active ? "" : undefined} aria-current={active ? "page" : undefined} data-liteds-nav="" {...props} />;
}

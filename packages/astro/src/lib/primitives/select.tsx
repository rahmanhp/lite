/** @jsxImportSource preact */
import { menuKeys } from "@/lib/browser";
import { both, createContext, El, Layer, useContext, useId, useLayoutEffect, useRef, useRefs, useState, useValue, type LayerProps, type Placement, type Props, type ReactNode } from "./core";

type State = {
  value: string;
  choose: (value: string) => void;
  open: boolean;
  setOpen: (open: boolean) => void;
  id: string;
  disabled?: boolean;
  required?: boolean;
  trigger: { current: HTMLElement | null };
  /** The words of each option, for the closed field. */
  words: Map<string, ReactNode>;
};
const Context = createContext<State>(null!);
const Option = createContext<{ value: string; chosen: boolean }>(null!);

export type RootProps = {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  required?: boolean;
  name?: string;
  children?: ReactNode;
};
export function Root({ value: prop, defaultValue = "", onValueChange, open: openProp, defaultOpen = false, onOpenChange, disabled, required, name, children }: RootProps) {
  const [value, choose] = useValue(prop, defaultValue, onValueChange);
  const [open, setOpen] = useValue(openProp, defaultOpen, onOpenChange);
  const trigger = useRef<HTMLElement>(null);
  const words = useRef(new Map<string, ReactNode>()).current;
  // The options are read after the trigger is drawn: draw once more when there are words to show.
  const [, again] = useState(0);
  useLayoutEffect(() => again((n) => n + 1), [value]);
  return (
    <Context.Provider value={{ value, choose, open, setOpen, id: useId(), disabled, required, trigger, words }}>
      {children}
      {name && <input type="hidden" aria-hidden="true" name={name} value={value} disabled={disabled} />}
    </Context.Provider>
  );
}
export function Trigger({ ref, onClick, onKeyDown, disabled: own, ...props }: Props<"button">) {
  const { value, choose, open, setOpen, id, trigger, required, words, ...state } = useContext(Context);
  const disabled = state.disabled || Boolean(own);
  return (
    <El
      as="button"
      type="button"
      role="combobox"
      aria-controls={id}
      aria-expanded={open}
      aria-required={required}
      aria-autocomplete="none"
      data-state={open ? "open" : "closed"}
      disabled={disabled}
      data-disabled={disabled ? "" : undefined}
      data-placeholder={value === "" ? "" : undefined}
      {...props}
      ref={useRefs(ref as never, trigger as never)}
      onClick={both(onClick, () => setOpen(!open))}
      onKeyDown={both(onKeyDown as never, (event: KeyboardEvent) => {
        if (["ArrowDown", "ArrowUp"].includes(event.key)) {
          event.preventDefault();
          return setOpen(true);
        }
        if (event.key.length !== 1 || event.key === " " || event.ctrlKey || event.metaKey) return;
        // A letter picks the next option that starts with it, without opening the list.
        const all = [...words].filter(([, text]) => typeof text === "string" && text.toLowerCase().startsWith(event.key.toLowerCase()));
        const next = all[(all.findIndex(([key]) => key === value) + 1) % (all.length || 1)];
        if (next) choose(next[0]);
      })}
    />
  );
}
export function Value({ placeholder, children, style, ...props }: Props<"span"> & { placeholder?: ReactNode }) {
  const { value, words } = useContext(Context);
  return (
    <El as="span" {...props} style={{ pointerEvents: "none", ...(style as object) }}>
      {value === "" ? placeholder : (children ?? words.get(value))}
    </El>
  );
}
export function Icon(props: Props<"span">) {
  return <El as="span" aria-hidden="true" {...props} />;
}
export function Portal({ children }: { children?: ReactNode }) {
  return <>{children}</>;
}
export type ContentProps = Props<"div"> & Placement & { position?: "popper" | "item-aligned" } & Pick<LayerProps, "onCloseAutoFocus" | "onEscapeKeyDown" | "onPointerDownOutside">;
export function Content(all: ContentProps) {
  const { position: _, side, align = "start", sideOffset, alignOffset, collisionPadding = 10, avoidCollisions, onCloseAutoFocus, onEscapeKeyDown, onPointerDownOutside, children, ...props } = all;
  const { open, setOpen, id, trigger } = useContext(Context);
  return (
    <>
      {/* The options are always read, so the closed field can show the words of the chosen one. */}
      {!open && <Reading.Provider value>{children}</Reading.Provider>}
      <Layer
        open={open}
        modal
        anchor={() => trigger.current}
        placement={{ side, align, sideOffset, alignOffset, collisionPadding, avoidCollisions }}
        onClose={() => setOpen(false)}
        onOpenAutoFocus={(event) => event.preventDefault()}
        onCloseAutoFocus={onCloseAutoFocus}
        onEscapeKeyDown={onEscapeKeyDown}
        onPointerDownOutside={onPointerDownOutside}
        onOpened={(content) => {
          const stop = menuKeys(content, "[role=option]");
          const chosen = content.querySelector<HTMLElement>("[role=option][aria-selected=true]") ?? content.querySelector<HTMLElement>("[role=option]:not([data-disabled])");
          (chosen ?? content).focus({ preventScroll: true });
          chosen?.scrollIntoView?.({ block: "nearest" });
          return stop;
        }}
        panel={(setContent) => (
          <El role="listbox" id={id} tabIndex={-1} data-state={open ? "open" : "closed"} {...props} ref={setContent}>
            {children}
          </El>
        )}
      />
    </>
  );
}
const Reading = createContext(false);
export function Viewport({ children, ...props }: Props<"div">) {
  return useContext(Reading) ? <>{children}</> : <El role="presentation" {...props}>{children}</El>;
}
export function Item({ value, disabled, textValue, children, onClick, ...props }: Omit<Props<"div">, "value"> & { value: string; disabled?: boolean; textValue?: string }) {
  const state = useContext(Context);
  const reading = useContext(Reading);
  const chosen = state.value === value;
  return (
    <Option.Provider value={{ value, chosen }}>
      {reading ? (
        children
      ) : (
        <El
          role="option"
          aria-selected={chosen}
          data-state={chosen ? "checked" : "unchecked"}
          aria-disabled={disabled || undefined}
          data-disabled={disabled ? "" : undefined}
          data-text={textValue}
          tabIndex={-1}
          {...props}
          onClick={both(onClick, () => {
            if (disabled) return;
            state.choose(value);
            state.setOpen(false);
          })}
        >
          {children}
        </El>
      )}
    </Option.Provider>
  );
}
export function ItemText({ children, ...props }: Props<"span">) {
  const { value } = useContext(Option);
  const words = Array.isArray(children) && children.every((child) => typeof child === "string" || typeof child === "number") ? children.join("") : children;
  useContext(Context).words.set(value, words as ReactNode);
  return useContext(Reading) ? null : <El as="span" {...props}>{children}</El>;
}
export function ItemIndicator(props: Props<"span">) {
  const { chosen } = useContext(Option);
  return chosen && !useContext(Reading) ? <El as="span" aria-hidden="true" {...props} /> : null;
}
const quiet = (Part: (props: Props<"div">) => ReactNode) => (props: Props<"div">) => (useContext(Reading) ? null : <Part {...props} />);
export function Group({ children, ...props }: Props<"div">) {
  return useContext(Reading) ? <>{children}</> : <El role="group" {...props}>{children}</El>;
}
export const Label = quiet((props) => <El {...props} />);
export const Separator = quiet((props) => <El aria-hidden="true" {...props} />);

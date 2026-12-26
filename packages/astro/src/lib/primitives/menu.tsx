/** @jsxImportSource preact */
import { emit, menuKeys } from "@/lib/browser";
import { both, createContext, El, Layer, useContext, useId, useRef, useRefs, useValue, type LayerProps, type Placement, type Props, type ReactNode } from "./core";

type State = {
  open: boolean;
  setOpen: (open: boolean) => void;
  modal: boolean;
  id: string;
  trigger: { current: HTMLElement | null };
  /** Where a context menu was asked for. */
  point: { current: DOMRect | null };
  first: { current: "first" | "last" | null };
};
const Context = createContext<State>(null!);
const Radio = createContext<{ value?: string; onValueChange?: (value: string) => void }>({});
const Checked = createContext(false);

export type RootProps = { open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void; modal?: boolean; children?: ReactNode };
export function Root({ open: openProp, defaultOpen = false, onOpenChange, modal = true, children }: RootProps) {
  const [open, setOpen] = useValue(openProp, defaultOpen, onOpenChange);
  const trigger = useRef<HTMLElement>(null);
  const point = useRef<DOMRect>(null);
  const first = useRef<"first" | "last" | null>(null);
  return <Context.Provider value={{ open, setOpen, modal, id: useId(), trigger, point, first }}>{children}</Context.Provider>;
}
export function Trigger({ ref, onClick, onKeyDown, disabled, ...props }: Props<"button">) {
  const { open, setOpen, id, trigger, first } = useContext(Context);
  return (
    <El
      as="button"
      type="button"
      id={`${id}-trigger`}
      aria-haspopup="menu"
      aria-expanded={open}
      aria-controls={open ? id : undefined}
      data-state={open ? "open" : "closed"}
      data-disabled={disabled ? "" : undefined}
      disabled={disabled}
      {...props}
      ref={useRefs(ref as never, trigger as never)}
      onClick={both(onClick, (event: MouseEvent) => {
        // A press from the keyboard has no pointer: the first row is chosen then.
        first.current = event.detail === 0 ? "first" : null;
        setOpen(!open);
      })}
      onKeyDown={both(onKeyDown as never, (event: KeyboardEvent) => {
        if (event.key !== "ArrowDown") return;
        event.preventDefault();
        first.current = "first";
        setOpen(true);
      })}
    />
  );
}
/** The area a context menu belongs to: right-click, a long press, or the menu key. */
export function ContextTrigger({ onContextMenu, disabled, ...props }: Props<"span"> & { disabled?: boolean }) {
  const { open, setOpen, point } = useContext(Context);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const at = (x: number, y: number) => {
    point.current = new DOMRect(x, y, 0, 0);
    setOpen(true);
  };
  const stop = () => clearTimeout(timer.current);
  return (
    <El
      as="span"
      data-state={open ? "open" : "closed"}
      data-disabled={disabled ? "" : undefined}
      {...props}
      style={{ WebkitTouchCallout: "none", ...(props.style as object) }}
      onContextMenu={
        disabled
          ? onContextMenu
          : both(onContextMenu as never, (event: MouseEvent) => {
              stop();
              event.preventDefault();
              at(event.clientX, event.clientY);
            })
      }
      onPointerDown={(event: PointerEvent) => {
        if (disabled || event.pointerType === "mouse") return;
        stop();
        timer.current = setTimeout(() => at(event.clientX, event.clientY), 700);
      }}
      onPointerMove={stop}
      onPointerCancel={stop}
      onPointerUp={stop}
    />
  );
}
export function Portal({ children }: { children?: ReactNode; forceMount?: boolean }) {
  return <>{children}</>;
}
export type ContentProps = Props<"div"> & Placement & Pick<LayerProps, "onCloseAutoFocus" | "onEscapeKeyDown" | "onPointerDownOutside" | "onInteractOutside"> & { loop?: boolean };
export function Content(all: ContentProps) {
  const { side, align, sideOffset, alignOffset, collisionPadding, avoidCollisions, loop, onCloseAutoFocus, onEscapeKeyDown, onPointerDownOutside, onInteractOutside, ref, ...props } = all;
  const { open, setOpen, modal, id, trigger, point, first } = useContext(Context);
  const own = useRefs(ref as never);
  const context = !trigger.current;
  return (
    <Layer
      open={open}
      modal={modal}
      anchor={() => trigger.current ?? (point.current && { getBoundingClientRect: () => point.current! })}
      placement={{ side: side ?? (context ? "right" : undefined), align: align ?? (context ? "start" : undefined), sideOffset: sideOffset ?? (context ? 2 : 0), alignOffset, collisionPadding, avoidCollisions }}
      inside={(target) => !modal && (trigger.current?.contains(target) ?? false)}
      onClose={() => setOpen(false)}
      onOpenAutoFocus={(event) => event.preventDefault()}
      onCloseAutoFocus={onCloseAutoFocus}
      onEscapeKeyDown={onEscapeKeyDown}
      onPointerDownOutside={onPointerDownOutside}
      onInteractOutside={onInteractOutside}
      onOpened={(content) => {
        const keys = menuKeys(content, ITEMS, { loop });
        // Rows that came as HTML, from the slot of an `.astro` component: they send `liteds:select`.
        const onClick = (event: MouseEvent) => {
          const item = (event.target as Element).closest<HTMLElement>('[data-liteds-part~="menu-item"]');
          if (item && !item.hasAttribute("data-disabled") && emit(item, "select", item.dataset.value ?? item.textContent?.trim())) setOpen(false);
        };
        content.addEventListener("click", onClick);
        const stop = () => {
          keys();
          content.removeEventListener("click", onClick);
        };
        const items = content.querySelectorAll<HTMLElement>(`:is(${ITEMS}):not([data-disabled])`);
        (first.current ? items[first.current === "first" ? 0 : items.length - 1] : content)?.focus({ preventScroll: true });
        first.current = null;
        return stop;
      }}
      panel={(setContent) => (
        <El
          role="menu"
          id={id}
          aria-orientation="vertical"
          aria-labelledby={context ? undefined : `${id}-trigger`}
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
const ITEMS = "[role=menuitem], [role=menuitemradio], [role=menuitemcheckbox]";

export type ItemProps = Omit<Props<"div">, "onSelect"> & { disabled?: boolean; textValue?: string; onSelect?: (event: Event) => void };
export function Item({ disabled, textValue, onSelect, onClick, ...props }: ItemProps) {
  const { setOpen } = useContext(Context);
  return (
    <El
      role="menuitem"
      tabIndex={-1}
      aria-disabled={disabled || undefined}
      data-disabled={disabled ? "" : undefined}
      data-text={textValue}
      {...props}
      onClick={both(onClick, () => {
        if (disabled) return;
        const event = new CustomEvent("menu.itemSelect", { cancelable: true });
        onSelect?.(event);
        if (!event.defaultPrevented) setOpen(false);
      })}
    />
  );
}
export function CheckboxItem({ checked = false, onCheckedChange, onSelect, ...props }: ItemProps & { checked?: boolean; onCheckedChange?: (checked: boolean) => void }) {
  return (
    <Checked.Provider value={checked}>
      <Item
        role="menuitemcheckbox"
        aria-checked={checked}
        data-state={checked ? "checked" : "unchecked"}
        {...props}
        onSelect={(event) => {
          onCheckedChange?.(!checked);
          onSelect?.(event);
        }}
      />
    </Checked.Provider>
  );
}
export function RadioGroup({ value, onValueChange, ...props }: Props<"div"> & { value?: string; onValueChange?: (value: string) => void }) {
  return (
    <Radio.Provider value={{ value, onValueChange }}>
      <El role="group" {...props} />
    </Radio.Provider>
  );
}
export function RadioItem({ value, onSelect, ...props }: ItemProps & { value: string }) {
  const group = useContext(Radio);
  const checked = group.value === value;
  return (
    <Checked.Provider value={checked}>
      <Item
        role="menuitemradio"
        aria-checked={checked}
        data-state={checked ? "checked" : "unchecked"}
        {...props}
        onSelect={(event) => {
          group.onValueChange?.(value);
          onSelect?.(event);
        }}
      />
    </Checked.Provider>
  );
}
export function ItemIndicator(props: Props<"span">) {
  return useContext(Checked) ? <El as="span" data-state="checked" {...props} /> : null;
}
export function Group(props: Props<"div">) {
  return <El role="group" {...props} />;
}
export function Label(props: Props<"div">) {
  return <El {...props} />;
}
export function Separator(props: Props<"div">) {
  return <El role="separator" aria-orientation="horizontal" {...props} />;
}

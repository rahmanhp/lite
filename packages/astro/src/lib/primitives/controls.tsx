/** @jsxImportSource preact */
import { roving, sliderKey, sliderValue, snap } from "@/lib/browser";
import { both, createContext, El, useContext, useEffect, useRef, useRefs, useValue, type Props } from "./core";

/** Checkbox, Switch, Radio Group, Toggle, Toggle Group, Toolbar and Slider. */

/** Hidden, so a form still sends the value of a control that is a button. */
function Hidden({ name, value, checked, required, disabled, form }: { name?: string; value: string; checked: boolean; required?: boolean; disabled?: boolean; form?: string }) {
  if (!name) return null;
  return (
    <input
      type="checkbox"
      aria-hidden="true"
      tabIndex={-1}
      name={name}
      value={value}
      checked={checked}
      required={required}
      disabled={disabled}
      form={form}
      onChange={() => undefined}
      style={{ position: "absolute", pointerEvents: "none", opacity: 0, margin: 0, transform: "translateX(-100%)", width: 16, height: 16 }}
    />
  );
}

// ------------------------------------------------------------------------------------------------------ checkbox

export type CheckedState = boolean | "indeterminate";
const Check = createContext<{ state: string; disabled?: boolean }>({ state: "unchecked" });
type CheckProps<T> = Omit<Props<"button">, "checked" | "defaultChecked" | "value"> & {
  checked?: T;
  defaultChecked?: T;
  onCheckedChange?: (checked: T) => void;
  required?: boolean;
  name?: string;
  value?: string;
};
const checkState = (checked: CheckedState) => (checked === "indeterminate" ? checked : checked ? "checked" : "unchecked");

function CheckboxRoot({ checked: prop, defaultChecked = false, onCheckedChange, required, disabled, name, value = "on", form, onClick, onKeyDown, ...props }: CheckProps<CheckedState>) {
  const [checked, setChecked] = useValue<CheckedState>(prop, defaultChecked, onCheckedChange);
  const state = checkState(checked);
  return (
    <Check.Provider value={{ state, disabled: Boolean(disabled) }}>
      <El
        as="button"
        type="button"
        role="checkbox"
        aria-checked={checked === "indeterminate" ? "mixed" : checked}
        aria-required={required}
        data-state={state}
        data-disabled={disabled ? "" : undefined}
        disabled={disabled}
        value={value}
        {...props}
        onKeyDown={both(onKeyDown as never, (event: KeyboardEvent) => event.key === "Enter" && event.preventDefault())}
        onClick={both(onClick, () => setChecked(checked === "indeterminate" ? true : !checked))}
      />
      <Hidden name={name} value={value} checked={checked === true} required={required} disabled={Boolean(disabled)} form={form as string} />
    </Check.Provider>
  );
}
function CheckboxIndicator({ forceMount: _, style, ...props }: Props<"span"> & { forceMount?: boolean }) {
  const { state, disabled } = useContext(Check);
  if (state === "unchecked") return null;
  return <El as="span" data-state={state} data-disabled={disabled ? "" : undefined} {...props} style={{ pointerEvents: "none", ...(style as object) }} />;
}
export const Checkbox = { Root: CheckboxRoot, Indicator: CheckboxIndicator };

// -------------------------------------------------------------------------------------------------------- switch

function SwitchRoot({ checked: prop, defaultChecked = false, onCheckedChange, required, disabled, name, value = "on", form, onClick, ...props }: CheckProps<boolean>) {
  const [checked, setChecked] = useValue(prop, defaultChecked, onCheckedChange);
  return (
    <Check.Provider value={{ state: checkState(checked), disabled: Boolean(disabled) }}>
      <El
        as="button"
        type="button"
        role="switch"
        aria-checked={checked}
        aria-required={required}
        data-state={checkState(checked)}
        data-disabled={disabled ? "" : undefined}
        disabled={disabled}
        value={value}
        {...props}
        onClick={both(onClick, () => setChecked(!checked))}
      />
      <Hidden name={name} value={value} checked={checked} required={required} disabled={Boolean(disabled)} form={form as string} />
    </Check.Provider>
  );
}
function SwitchThumb(props: Props<"span">) {
  const { state, disabled } = useContext(Check);
  return <El as="span" data-state={state} data-disabled={disabled ? "" : undefined} {...props} />;
}
export const Switch = { Root: SwitchRoot, Thumb: SwitchThumb };

// --------------------------------------------------------------------------------------------------------- radio

const Radio = createContext<{ value: string | undefined; setValue: (value: string) => void; name?: string; required?: boolean; disabled?: boolean }>(null!);
export type RadioRootProps = Omit<Props<"div">, "value" | "defaultValue"> & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  name?: string;
  required?: boolean;
  disabled?: boolean;
  orientation?: "horizontal" | "vertical";
  loop?: boolean;
};
function RadioRoot({ value: prop, defaultValue, onValueChange, name, required, disabled, orientation, loop = true, ref, ...props }: RadioRootProps) {
  const [value, setValue] = useValue<string | undefined>(prop, defaultValue, onValueChange as (value: string | undefined) => void);
  const root = useRef<HTMLElement>(null);
  useEffect(() => (root.current ? roving(root.current, "[role=radio]", { loop, onMove: (item) => item.click() }) : undefined), [loop]);
  return (
    <Radio.Provider value={{ value, setValue, name, required, disabled }}>
      <El role="radiogroup" tabIndex={-1} aria-required={required} aria-orientation={orientation} data-disabled={disabled ? "" : undefined} {...props} style={{ outline: "none", ...(props.style as object) }} ref={useRefs(ref as never, root as never)} />
    </Radio.Provider>
  );
}
function RadioItem({ value, disabled: own, onClick, onKeyDown, ...props }: Omit<Props<"button">, "value"> & { value: string }) {
  const group = useContext(Radio);
  const disabled = group.disabled || Boolean(own);
  const checked = group.value === value;
  return (
    <Check.Provider value={{ state: checkState(checked), disabled }}>
      <El
        as="button"
        type="button"
        role="radio"
        aria-checked={checked}
        data-state={checkState(checked)}
        data-disabled={disabled ? "" : undefined}
        disabled={disabled}
        value={value}
        tabIndex={checked || group.value === undefined ? 0 : -1}
        {...props}
        onKeyDown={both(onKeyDown as never, (event: KeyboardEvent) => event.key === "Enter" && event.preventDefault())}
        onClick={both(onClick, () => group.setValue(value))}
      />
      <Hidden name={group.name} value={value} checked={checked} required={group.required} disabled={disabled} />
    </Check.Provider>
  );
}
function RadioIndicator({ forceMount: _, ...props }: Props<"span"> & { forceMount?: boolean }) {
  const { state, disabled } = useContext(Check);
  return state === "unchecked" ? null : <El as="span" data-state={state} data-disabled={disabled ? "" : undefined} {...props} />;
}
export const RadioGroup = { Root: RadioRoot, Item: RadioItem, Indicator: RadioIndicator };

// ------------------------------------------------------------------------------------------------------- toggles

export type ToggleProps = Props<"button"> & { pressed?: boolean; defaultPressed?: boolean; onPressedChange?: (pressed: boolean) => void };
function ToggleRoot({ pressed: prop, defaultPressed = false, onPressedChange, onClick, disabled, ...props }: ToggleProps) {
  const [pressed, setPressed] = useValue(prop, defaultPressed, onPressedChange);
  return (
    <El
      as="button"
      type="button"
      aria-pressed={pressed}
      data-state={pressed ? "on" : "off"}
      data-disabled={disabled ? "" : undefined}
      disabled={disabled}
      {...props}
      onClick={both(onClick, () => setPressed(!pressed))}
    />
  );
}
export const Toggle = { Root: ToggleRoot };

const Group = createContext<{ type: "single" | "multiple"; value: string[]; toggle: (value: string) => void; disabled?: boolean }>(null!);
export type ToggleGroupRootProps = Omit<Props<"div">, "value" | "defaultValue"> & { disabled?: boolean; orientation?: "horizontal" | "vertical"; loop?: boolean; rovingFocus?: boolean } & (
    | { type: "single"; value?: string; defaultValue?: string; onValueChange?: (value: string) => void }
    | { type: "multiple"; value?: string[]; defaultValue?: string[]; onValueChange?: (value: string[]) => void }
  );
function ToggleGroupRoot({ type, value: prop, defaultValue, onValueChange, disabled, orientation, loop = true, rovingFocus: _, ref, ...props }: ToggleGroupRootProps) {
  const list = (v: string | string[] | undefined) => (v === undefined ? undefined : Array.isArray(v) ? v : v ? [v] : []);
  const [value, setValue] = useValue<string[]>(list(prop), list(defaultValue) ?? [], (next) =>
    type === "single" ? (onValueChange as (value: string) => void)?.(next[0] ?? "") : (onValueChange as (value: string[]) => void)?.(next),
  );
  const root = useRef<HTMLElement>(null);
  useEffect(() => (root.current ? roving(root.current, "button", { orientation: orientation ?? "both", loop }) : undefined), [orientation, loop]);
  const toggle = (item: string) => {
    const on = value.includes(item);
    if (type === "single") setValue(on ? [] : [item]);
    else setValue(on ? value.filter((other) => other !== item) : [...value, item]);
  };
  return (
    <Group.Provider value={{ type, value, toggle, disabled }}>
      <El role={type === "single" ? "radiogroup" : "toolbar"} tabIndex={-1} {...props} style={{ outline: "none", ...(props.style as object) }} ref={useRefs(ref as never, root as never)} />
    </Group.Provider>
  );
}
function ToggleGroupItem({ value, disabled: own, onClick, ...props }: Omit<Props<"button">, "value"> & { value: string }) {
  const group = useContext(Group);
  const on = group.value.includes(value);
  const disabled = group.disabled || Boolean(own);
  const state = group.type === "single" ? { role: "radio", "aria-checked": on } : { "aria-pressed": on };
  return (
    <El
      as="button"
      type="button"
      {...state}
      data-state={on ? "on" : "off"}
      data-disabled={disabled ? "" : undefined}
      disabled={disabled}
      value={value}
      tabIndex={on || !group.value.length ? 0 : -1}
      {...props}
      onClick={both(onClick, () => group.toggle(value))}
    />
  );
}
export const ToggleGroup = { Root: ToggleGroupRoot, Item: ToggleGroupItem };

// ------------------------------------------------------------------------------------------------------- toolbar

const Bar = createContext<"horizontal" | "vertical">("horizontal");
function ToolbarRoot({ orientation = "horizontal", loop = true, ref, ...props }: Props<"div"> & { orientation?: "horizontal" | "vertical"; loop?: boolean }) {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const bar = root.current;
    if (!bar) return;
    // One stop for Tab: the first tool, until another one had the focus.
    const items = () => [...bar.querySelectorAll<HTMLElement>("[data-liteds-tool]")];
    const settle = () => {
      const all = items();
      if (all.length && all.filter((item) => item.tabIndex === 0).length !== 1) all.forEach((item, i) => (item.tabIndex = i === 0 ? 0 : -1));
    };
    settle();
    const watch = new MutationObserver(settle);
    watch.observe(bar, { childList: true, subtree: true });
    const stop = roving(bar, "[data-liteds-tool]", { orientation, loop });
    return () => {
      watch.disconnect();
      stop();
    };
  }, [orientation, loop]);
  return (
    <Bar.Provider value={orientation}>
      <El role="toolbar" tabIndex={-1} aria-orientation={orientation} {...props} style={{ outline: "none", ...(props.style as object) }} ref={useRefs(ref as never, root as never)} />
    </Bar.Provider>
  );
}
export const Toolbar = {
  Root: ToolbarRoot,
  Button: (props: Props<"button">) => <El as="button" type="button" data-liteds-tool="" {...props} />,
  Separator: (props: Props<"div">) => {
    const orientation = useContext(Bar) === "horizontal" ? "vertical" : "horizontal";
    return <El role="separator" data-orientation={orientation} aria-orientation={orientation === "vertical" ? "vertical" : undefined} {...props} />;
  },
};

// -------------------------------------------------------------------------------------------------------- slider

type SliderState = { value: number[]; min: number; max: number; step: number; vertical: boolean; disabled?: boolean; move: (index: number, value: number, done: boolean) => void; name?: string };
const SliderContext = createContext<SliderState & { next: { current: number } }>(null!);
export type SliderRootProps = Omit<Props<"span">, "value" | "defaultValue"> & {
  value?: number[];
  defaultValue?: number[];
  onValueChange?: (value: number[]) => void;
  onValueCommit?: (value: number[]) => void;
  min?: number;
  max?: number;
  step?: number;
  minStepsBetweenThumbs?: number;
  orientation?: "horizontal" | "vertical";
  disabled?: boolean;
  name?: string;
  inverted?: boolean;
};
function SliderRoot(all: SliderRootProps) {
  const { value: prop, defaultValue, onValueChange, onValueCommit, min = 0, max = 100, step = 1, minStepsBetweenThumbs = 0, orientation = "horizontal", disabled, name, inverted: _, ref, onPointerDown, style, children, ...props } = all;
  const [value, setValue] = useValue<number[]>(prop, defaultValue ?? [min], onValueChange);
  const root = useRef<HTMLElement>(null);
  const drag = useRef<number | null>(null);
  const latest = useRef(value);
  latest.current = value;
  const vertical = orientation === "vertical";
  const o = { min, max, step, vertical };
  const move = (index: number, to: number, done: boolean) => {
    const gap = minStepsBetweenThumbs * step;
    const low = index > 0 ? latest.current[index - 1] + gap : min;
    const high = index < latest.current.length - 1 ? latest.current[index + 1] - gap : max;
    const next = latest.current.map((old, i) => (i === index ? snap(Math.min(high, Math.max(low, to)), o) : old));
    if (next[index] !== latest.current[index]) {
      latest.current = next;
      setValue(next);
    }
    if (done) onValueCommit?.(next);
  };
  const next = { current: 0 };
  return (
    <SliderContext.Provider value={{ value, ...o, disabled, move, next, name }}>
      <El
        as="span"
        aria-disabled={disabled || undefined}
        data-disabled={disabled ? "" : undefined}
        data-orientation={orientation}
        {...props}
        style={{ "--radix-slider-thumb-transform": vertical ? "translateY(50%)" : "translateX(-50%)", ...(style as object) }}
        ref={useRefs(ref as never, root as never)}
        onPointerDown={both(onPointerDown as never, (event: PointerEvent) => {
          if (disabled || event.button !== 0 || !root.current) return;
          const at = sliderValue(root.current, event, o);
          const near = latest.current.map((v) => Math.abs(v - at));
          const index = near.lastIndexOf(Math.min(...near));
          drag.current = index;
          root.current.setPointerCapture(event.pointerId);
          event.preventDefault();
          root.current.querySelectorAll<HTMLElement>("[role=slider]")[index]?.focus();
          move(index, at, false);
        })}
        onPointerMove={(event: PointerEvent) => drag.current !== null && root.current && move(drag.current, sliderValue(root.current, event, o), false)}
        onPointerUp={() => {
          if (drag.current === null) return;
          drag.current = null;
          onValueCommit?.(latest.current);
        }}
        onPointerCancel={() => (drag.current = null)}
      >
        {children}
      </El>
    </SliderContext.Provider>
  );
}
const part = (value: number, { min, max }: { min: number; max: number }) => (max === min ? 0 : ((value - min) / (max - min)) * 100);
export const Slider = {
  Root: SliderRoot,
  Track: (props: Props<"span">) => {
    const { vertical, disabled } = useContext(SliderContext);
    return <El as="span" data-disabled={disabled ? "" : undefined} data-orientation={vertical ? "vertical" : "horizontal"} {...props} />;
  },
  Range: ({ style, ...props }: Props<"span">) => {
    const state = useContext(SliderContext);
    const parts = state.value.map((value) => part(value, state));
    const [from, to] = [parts.length > 1 ? Math.min(...parts) : 0, 100 - Math.max(...parts)];
    const ends = state.vertical ? { bottom: `${from}%`, top: `${to}%` } : { left: `${from}%`, right: `${to}%` };
    return <El as="span" data-orientation={state.vertical ? "vertical" : "horizontal"} data-disabled={state.disabled ? "" : undefined} {...props} style={{ ...(style as object), ...ends }} />;
  },
  Thumb: ({ index: given, style, onKeyDown, ...props }: Props<"span"> & { index?: number }) => {
    const state = useContext(SliderContext);
    // Thumbs are written in the order of their values.
    const index = given ?? state.next.current++;
    const value = state.value[index];
    const at = part(value, state);
    // Keeps the thumb inside the ends of the track: 16px wide, moved by up to half of it.
    const shift = `${8 - (at / 100) * 16}px`;
    return (
      <span style={{ transform: "var(--radix-slider-thumb-transform)", position: "absolute", [state.vertical ? "bottom" : "left"]: `calc(${at}% + ${shift})` }}>
        <El
          as="span"
          role="slider"
          aria-valuemin={state.min}
          aria-valuenow={value}
          aria-valuemax={state.max}
          aria-orientation={state.vertical ? "vertical" : "horizontal"}
          data-orientation={state.vertical ? "vertical" : "horizontal"}
          data-disabled={state.disabled ? "" : undefined}
          tabIndex={state.disabled ? undefined : 0}
          {...props}
          style={style as object}
          onKeyDown={both(onKeyDown as never, (event: KeyboardEvent) => {
            const next = state.disabled ? undefined : sliderKey(event, value, state);
            if (next === undefined) return;
            event.preventDefault();
            state.move(index, next, true);
          })}
        />
        {state.name && <input type="hidden" name={state.value.length > 1 ? `${state.name}[]` : state.name} value={value} />}
      </span>
    );
  },
};

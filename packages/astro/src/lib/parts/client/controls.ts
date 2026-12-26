import { roving, sliderKey, sliderValue, snap, type Orientation } from "@/lib/browser";
import { behavior, control, emit, onReset, part, parts, settings, tellForm } from "@/lib/browser/behavior";

/** Checkbox, Switch, Radio Group, Toggle, Toggle Group, Toolbar and Slider. */

/** The hidden field of a control that is a button, right after it. */
const fieldOf = (button: HTMLElement) => {
  const next = button.nextElementSibling;
  return next instanceof HTMLInputElement && next.type === "checkbox" && next.ariaHidden === "true" ? next : null;
};
const showCheck = (button: HTMLElement, checked: boolean | "indeterminate") => {
  const state = checked === "indeterminate" ? checked : checked ? "checked" : "unchecked";
  button.setAttribute("aria-checked", checked === "indeterminate" ? "mixed" : String(checked));
  button.dataset.state = state;
  button.querySelectorAll<HTMLElement>("[data-liteds-indicator]").forEach((mark) => {
    mark.dataset.state = state;
    if (mark.dataset.litedsIndicator === "") mark.hidden = state === "unchecked";
  });
  const field = fieldOf(button);
  if (field) field.checked = checked === true;
};
const noEnter = (event: KeyboardEvent) => event.key === "Enter" && event.preventDefault();

behavior("check", (button) => {
  const now = () => (button.dataset.state === "indeterminate" ? "indeterminate" : button.dataset.state === "checked");
  const initial = now();
  if (button.role === "checkbox") button.addEventListener("keydown", noEnter);
  button.addEventListener("click", (event) => {
    if (event.defaultPrevented) return;
    const next = now() !== true;
    if (!emit(button, "checked-change", next)) return;
    showCheck(button, next);
    tellForm(fieldOf(button));
  });
  control(button, { checked: { get: now, set: (next: boolean | "indeterminate") => showCheck(button, next) } });
  return onReset(button, () => showCheck(button, initial));
});

behavior("radio", (root) => {
  const items = () => parts(root, "radio-item");
  const value = () => items().find((item) => item.dataset.state === "checked")?.getAttribute("value") ?? undefined;
  const initial = value();
  const show = (next: string | undefined) =>
    items().forEach((item, i) => {
      const on = item.getAttribute("value") === next;
      showCheck(item, on);
      item.tabIndex = on || (next === undefined && i === 0) ? 0 : -1;
    });
  root.addEventListener("keydown", noEnter);
  root.addEventListener("click", (event) => {
    const item = items().find((item) => item.contains(event.target as Node));
    if (event.defaultPrevented || !item || item.dataset.state === "checked" || !emit(root, "value-change", item.getAttribute("value"))) return;
    show(item.getAttribute("value")!);
    tellForm(fieldOf(item));
  });
  control(root, { value: { get: value, set: show } });
  const stop = roving(root, "[role=radio]", { onMove: (item) => item.click() });
  const unreset = onReset(root, () => show(initial));
  return () => {
    stop();
    unreset();
  };
});

behavior("toggle", (button) => {
  const now = () => button.dataset.state === "on";
  const show = (on: boolean) => {
    button.dataset.state = on ? "on" : "off";
    button.setAttribute("aria-pressed", String(on));
  };
  button.addEventListener("click", (event) => !event.defaultPrevented && emit(button, "pressed-change", !now()) && show(!now()));
  control(button, { pressed: { get: now, set: show } });
});

behavior("togglegroup", (root) => {
  const { type = "single", orientation = "both" } = settings<{ type: "single" | "multiple"; orientation: Orientation }>(root);
  const items = () => parts(root, "togglegroup-item") as HTMLButtonElement[];
  const value = () => items().filter((item) => item.dataset.state === "on").map((item) => item.value);
  const show = (next: string[]) => {
    for (const item of items()) {
      const on = next.includes(item.value);
      item.dataset.state = on ? "on" : "off";
      item.setAttribute(type === "single" ? "aria-checked" : "aria-pressed", String(on));
    }
  };
  root.addEventListener("click", (event) => {
    const item = items().find((item) => item.contains(event.target as Node));
    if (!item || event.defaultPrevented) return;
    const now = value();
    const on = now.includes(item.value);
    const next = type === "single" ? (on ? [] : [item.value]) : on ? now.filter((other) => other !== item.value) : [...now, item.value];
    if (emit(root, "value-change", type === "single" ? (next[0] ?? "") : next)) show(next);
  });
  control(root, { value: { get: () => (type === "single" ? (value()[0] ?? "") : value()), set: (next: string | string[]) => show([next].flat().filter(Boolean)) } });
  return roving(root, '[data-liteds-part~="togglegroup-item"]', { orientation });
});

behavior("toolbar", (root) => roving(root, '[data-liteds-part~="toolbar-item"]', settings<{ orientation: Orientation; loop: boolean }>(root)));

behavior("slider", (root) => {
  const { min = 0, max = 100, step = 1, gap = 0, vertical = false, disabled = false } = settings<{ min: number; max: number; step: number; gap: number; vertical: boolean; disabled: boolean }>(root);
  const scale = { min, max, step, vertical };
  const thumbs = () => parts(root, "slider-thumb");
  let value = thumbs().map((thumb) => Number(thumb.getAttribute("aria-valuenow")));
  const initial = value;
  const share = (at: number) => (max === min ? 0 : ((at - min) / (max - min)) * 100);
  const show = (next: number[]) => {
    value = next;
    thumbs().forEach((thumb, i) => {
      thumb.setAttribute("aria-valuenow", String(next[i]));
      const place = thumb.parentElement!;
      place.style[vertical ? "bottom" : "left"] = `calc(${share(next[i])}% + ${8 - (share(next[i]) / 100) * 16}px)`;
      const field = place.querySelector<HTMLInputElement>("input");
      if (field) field.value = String(next[i]);
    });
    const range = part(root, "slider-range");
    if (!range) return;
    const all = next.map(share);
    range.style[vertical ? "bottom" : "left"] = `${all.length > 1 ? Math.min(...all) : 0}%`;
    range.style[vertical ? "top" : "right"] = `${100 - Math.max(...all)}%`;
  };
  const commit = () => {
    emit(root, "value-commit", value);
    thumbs().forEach((thumb) => tellForm(thumb.parentElement!.querySelector("input")));
  };
  const move = (index: number, to: number) => {
    const low = index > 0 ? value[index - 1] + gap * step : min;
    const high = index < value.length - 1 ? value[index + 1] - gap * step : max;
    const at = snap(Math.min(high, Math.max(low, to)), scale);
    if (at === value[index]) return;
    const next = value.map((old, i) => (i === index ? at : old));
    if (emit(root, "value-change", next)) show(next);
  };
  let drag = -1;
  root.addEventListener("pointerdown", (event) => {
    if (disabled || event.button !== 0 || event.defaultPrevented) return;
    const at = sliderValue(root, event, scale);
    const near = value.map((v) => Math.abs(v - at));
    drag = near.lastIndexOf(Math.min(...near));
    root.setPointerCapture(event.pointerId);
    event.preventDefault();
    thumbs()[drag]?.focus();
    move(drag, at);
  });
  root.addEventListener("pointermove", (event) => drag >= 0 && move(drag, sliderValue(root, event, scale)));
  root.addEventListener("pointerup", () => {
    if (drag >= 0) commit();
    drag = -1;
  });
  root.addEventListener("pointercancel", () => (drag = -1));
  root.addEventListener("keydown", (event) => {
    const index = thumbs().indexOf(event.target as HTMLElement);
    const next = disabled || index < 0 ? undefined : sliderKey(event, value[index], scale);
    if (next === undefined) return;
    event.preventDefault();
    move(index, next);
    commit();
  });
  control(root, { value: { get: () => value, set: (next: number | number[]) => show([next].flat()) } });
  return onReset(root, () => show(initial));
});

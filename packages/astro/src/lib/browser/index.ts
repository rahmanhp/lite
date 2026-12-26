/**
 * What the interactive components share in the browser: layers above the page, placing a panel next to its trigger,
 * focus, arrow keys and events. Plain DOM code, used by the scripts of the `.astro` components and by the Preact ones.
 */

/** Tells the page that something happened: `liteds:value-change` and the like. Returns false when a listener said no. */
export function emit(element: Element, name: string, detail?: unknown) {
  return element.dispatchEvent(new CustomEvent(`liteds:${name}`, { detail, bubbles: true, cancelable: true }));
}

const FOCUSABLE =
  'a[href], area[href], button:not(:disabled), input:not(:disabled):not([type="hidden"]), select:not(:disabled), textarea:not(:disabled), iframe, audio[controls], video[controls], summary, [contenteditable="true"], [tabindex]';

const isShown = (element: HTMLElement) => element.checkVisibility?.({ visibilityProperty: true }) ?? !element.closest("[hidden]");

/** Everything Tab stops at inside an element, in order. */
export const tabbable = (root: ParentNode) =>
  [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((element) => element.tabIndex >= 0 && !element.closest("[inert]") && isShown(element));

/** Runs once the closing animation of an element is over. */
export function afterMotion(element: Element, done: () => void) {
  const running = element.getAnimations?.().filter((animation) => animation.effect?.getComputedTiming().iterations !== Infinity) ?? [];
  if (!running.length) return done();
  void Promise.allSettled(running.map((animation) => animation.finished)).then(done);
}

// ------------------------------------------------------------------------------------------------------- placing

export type Side = "top" | "right" | "bottom" | "left";
export type Align = "start" | "center" | "end";
export type Placement = {
  side?: Side;
  align?: Align;
  sideOffset?: number;
  alignOffset?: number;
  /** Room that stays free between the panel and the edge of the window. */
  collisionPadding?: number;
  avoidCollisions?: boolean;
};
type Anchor = { getBoundingClientRect: () => DOMRect };

const OPPOSITE: Record<Side, Side> = { top: "bottom", bottom: "top", left: "right", right: "left" };

/** Keeps a fixed panel next to its anchor: turns to the other side and moves along the edge when there is no room. */
export function place(anchor: Anchor, panel: HTMLElement, options: Placement = {}) {
  const { side: wanted = "bottom", align = "center", sideOffset = 0, alignOffset = 0, collisionPadding: pad = 0, avoidCollisions = true } = options;
  const arrow = panel.querySelector<HTMLElement>("[data-liteds-arrow]");
  const update = () => {
    const at = anchor.getBoundingClientRect();
    const { innerWidth: vw, innerHeight: vh } = window;
    const offset = sideOffset + (arrow ? arrow.offsetHeight || 6 : 0);
    const space: Record<Side, number> = {
      top: at.top - offset - pad,
      bottom: vh - at.bottom - offset - pad,
      left: at.left - offset - pad,
      right: vw - at.right - offset - pad,
    };
    for (const name of ["popover", "select"]) {
      panel.style.setProperty(`--radix-${name}-trigger-width`, `${at.width}px`);
      panel.style.setProperty(`--radix-${name}-content-available-height`, `${Math.max(0, space.bottom, wanted === "bottom" ? 0 : space.top)}px`);
    }
    const width = panel.offsetWidth;
    const height = panel.offsetHeight;
    const needs = wanted === "top" || wanted === "bottom" ? height : width;
    const side = avoidCollisions && space[wanted] < needs && space[OPPOSITE[wanted]] > space[wanted] ? OPPOSITE[wanted] : wanted;
    const upright = side === "top" || side === "bottom";
    const [start, length, size, limit] = upright ? [at.left, at.width, width, vw] : [at.top, at.height, height, vh];
    let along = align === "start" ? start + alignOffset : align === "end" ? start + length - size - alignOffset : start + (length - size) / 2;
    if (avoidCollisions) along = Math.max(pad, Math.min(along, limit - size - pad));
    const across = side === "bottom" ? at.bottom + offset : side === "top" ? at.top - offset - height : side === "right" ? at.right + offset : at.left - offset - width;
    const [x, y] = upright ? [along, across] : [across, along];
    Object.assign(panel.style, { position: "fixed", margin: "0", left: `${Math.round(x)}px`, top: `${Math.round(y)}px` });
    panel.dataset.side = side;
    panel.dataset.align = align;
    if (arrow) {
      const middle = Math.max(4, Math.min(start + length / 2 - along - arrow.offsetWidth / 2, size - arrow.offsetWidth - 4));
      const turn = { top: "", bottom: "rotate(180deg)", left: "rotate(-90deg)", right: "rotate(90deg)" }[side];
      Object.assign(arrow.style, { position: "absolute", left: "", top: "", right: "", bottom: "", transform: turn });
      arrow.style[upright ? "left" : "top"] = `${middle}px`;
      arrow.style[OPPOSITE[side]] = `${-arrow.offsetHeight}px`;
    }
  };
  update();
  const again = () => update();
  window.addEventListener("scroll", again, { capture: true, passive: true });
  window.addEventListener("resize", again);
  const size = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(again);
  size?.observe(panel);
  if (anchor instanceof Element) size?.observe(anchor);
  return () => {
    window.removeEventListener("scroll", again, { capture: true });
    window.removeEventListener("resize", again);
    size?.disconnect();
  };
}

// -------------------------------------------------------------------------------------------------------- layers

export { LAYER_STYLE } from "./style";

let locks = 0;
let before = { overflow: "", paddingRight: "" };
/** Stops the page behind a modal from scrolling, without the jump of a scrollbar that goes away. */
export function lockScroll() {
  const { documentElement: root, body } = document;
  if (locks++ === 0) {
    before = { overflow: body.style.overflow, paddingRight: body.style.paddingRight };
    const bar = window.innerWidth - root.clientWidth;
    if (bar > 0) body.style.paddingRight = `${bar + parseFloat(getComputedStyle(body).paddingRight || "0")}px`;
    body.style.overflow = "hidden";
  }
  let locked = true;
  return () => {
    if (!locked) return;
    locked = false;
    if (--locks === 0) Object.assign(body.style, before);
  };
}

export type LayerOptions = {
  /** Places the panel next to this element. */
  anchor?: Anchor | null;
  placement?: Placement;
  /** Nothing behind it can be used while it is open. */
  modal?: boolean;
  /** Where the focus goes; `false` leaves it. The default is the first thing Tab stops at, then the panel. */
  focus?: HTMLElement | null | false;
  /** Gives the focus back when it closes. On by default. */
  restore?: boolean;
  /** A press on these does not count as outside. */
  inside?: (target: Node) => boolean;
  /** Escape or a press outside: close it, or don't. */
  onDismiss?: (reason: "escape" | "outside", event: Event) => void;
};
type Open = { content: HTMLElement; options: LayerOptions };
const open: Open[] = [];

function onKeyDown(event: KeyboardEvent) {
  if (event.key !== "Escape" || event.defaultPrevented || event.isComposing) return;
  const top = open.findLast(({ options }) => options.onDismiss);
  if (!top) return;
  event.preventDefault();
  top.options.onDismiss?.("escape", event);
}
function onPointerDown(event: PointerEvent) {
  const target = event.composedPath()[0] as Node;
  for (const item of [...open].reverse()) {
    if (item.content.contains(target) || item.options.inside?.(target)) return;
    item.options.onDismiss?.("outside", event);
    if (item.options.modal) return;
  }
}

/** Shows a layer with its panel. The returned function hides it once its closing animation is over. */
export function openLayer(layer: HTMLElement, content: HTMLElement, options: LayerOptions = {}) {
  const { anchor, placement, modal = false, focus, restore = true } = options;
  const last = document.activeElement as HTMLElement | null;
  layer.showPopover?.();
  layer.style.pointerEvents = modal ? "auto" : "none";
  content.style.pointerEvents = "auto";
  const unplace = anchor ? place(anchor, content, placement) : undefined;
  const unlock = modal ? lockScroll() : undefined;
  if (!open.length) {
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown, true);
  }
  const item: Open = { content, options };
  open.push(item);

  const trap = (event: KeyboardEvent) => {
    if (event.key !== "Tab" || event.altKey || event.ctrlKey || event.metaKey || open.at(-1) !== item) return;
    const stops = tabbable(content);
    const [first, end] = [stops[0], stops.at(-1)];
    const at = document.activeElement;
    const next = !first ? content : event.shiftKey ? (at === first || at === content ? end : null) : at === end ? first : null;
    if (!next) return;
    event.preventDefault();
    next.focus();
  };
  const keepIn = (event: FocusEvent) => {
    const target = event.target as Node;
    if (open.at(-1) === item && !layer.contains(target) && !options.inside?.(target)) (tabbable(content)[0] ?? content).focus();
  };
  if (modal) {
    content.addEventListener("keydown", trap);
    document.addEventListener("focusin", keepIn);
  }
  if (focus !== false) (focus ?? content.querySelector<HTMLElement>("[autofocus]") ?? tabbable(content)[0] ?? content).focus({ preventScroll: true });

  let closed = false;
  /** `now` skips the animation, for an element that leaves the page. */
  return (done?: () => void, now = false) => {
    if (closed) return;
    closed = true;
    open.splice(open.indexOf(item), 1);
    if (!open.length) {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown, true);
    }
    content.removeEventListener("keydown", trap);
    document.removeEventListener("focusin", keepIn);
    unlock?.();
    layer.style.pointerEvents = "none";
    const at = document.activeElement;
    if (restore && focus !== false && last?.isConnected && (!at || at === document.body || layer.contains(at))) last.focus({ preventScroll: true });
    const end = () => {
      unplace?.();
      if (layer.isConnected && layer.matches?.(":popover-open")) layer.hidePopover?.();
      done?.();
    };
    if (now) end();
    // Animations that a script starts because of the closing count too.
    else queueMicrotask(() => afterMotion(content, end));
  };
}

// ---------------------------------------------------------------------------------------------------- arrow keys

export type Orientation = "horizontal" | "vertical" | "both";

/** The item an arrow key, Home or End goes to, or nothing when the key is not for the list. */
export function nextItem(event: KeyboardEvent, items: HTMLElement[], current: Element | null, orientation: Orientation = "both", loop = true) {
  if (event.altKey || event.ctrlKey || event.metaKey || !items.length) return undefined;
  const rtl = getComputedStyle(items[0]).direction === "rtl";
  const forward = [orientation !== "horizontal" && "ArrowDown", orientation !== "vertical" && (rtl ? "ArrowLeft" : "ArrowRight")];
  const back = [orientation !== "horizontal" && "ArrowUp", orientation !== "vertical" && (rtl ? "ArrowRight" : "ArrowLeft")];
  const at = items.indexOf(current as HTMLElement);
  if (event.key === "Home") return items[0];
  if (event.key === "End") return items.at(-1);
  if (forward.includes(event.key)) return items[at + 1] ?? (loop || at < 0 ? items[0] : undefined);
  if (back.includes(event.key)) return at < 0 ? items.at(-1) : (items[at - 1] ?? (loop ? items.at(-1) : undefined));
  return undefined;
}

/** One stop for Tab in a row or list of controls; the arrow keys move inside it. */
export function roving(root: HTMLElement, selector: string, options: { orientation?: Orientation; loop?: boolean; onMove?: (item: HTMLElement) => void; /** `false`: Tab still stops at every item. */ tab?: boolean } = {}) {
  const items = () => [...root.querySelectorAll<HTMLElement>(selector)].filter((item) => !item.hasAttribute("disabled") && !item.hasAttribute("data-disabled"));
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.defaultPrevented) return;
    const all = items();
    const current = (event.target as Element).closest<HTMLElement>(selector);
    if (!current || !all.includes(current)) return;
    const next = nextItem(event, all, current, options.orientation, options.loop);
    if (!next) return;
    event.preventDefault();
    next.focus();
    options.onMove?.(next);
  };
  const onFocus = (event: FocusEvent) => {
    const current = (event.target as Element).closest<HTMLElement>(selector);
    if (current && root.contains(current)) for (const item of items()) item.tabIndex = item === current ? 0 : -1;
  };
  // Something has to take the Tab key, also when nothing is chosen.
  const one = options.tab !== false;
  const all = items();
  if (one && all.length && !all.some((item) => item.tabIndex === 0)) all[0].tabIndex = 0;
  root.addEventListener("keydown", onKeyDown);
  if (one) root.addEventListener("focusin", onFocus);
  return () => {
    root.removeEventListener("keydown", onKeyDown);
    root.removeEventListener("focusin", onFocus);
  };
}

/** Arrow keys, typing the first letters and the highlighted row in a menu or a list of options. */
export function menuKeys(content: HTMLElement, selector: string, options: { loop?: boolean; tab?: boolean } = {}) {
  const items = () => [...content.querySelectorAll<HTMLElement>(selector)].filter((item) => !item.hasAttribute("data-disabled"));
  let typed = "";
  let timer: ReturnType<typeof setTimeout> | undefined;
  const onKeyDown = (event: KeyboardEvent) => {
    if ((event.target as Element).closest("input, textarea") || event.defaultPrevented) return;
    const all = items();
    const current = (document.activeElement as Element | null)?.closest<HTMLElement>(selector) ?? null;
    if (event.key === "Tab") return options.tab ? undefined : event.preventDefault();
    if ((event.key === "Enter" || (event.key === " " && !typed)) && current) {
      event.preventDefault();
      return current.click();
    }
    const next = nextItem(event, all, current, "vertical", options.loop ?? false);
    if (next || ["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
      event.preventDefault();
      next?.focus();
      return;
    }
    if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) return;
    typed += event.key.toLowerCase();
    clearTimeout(timer);
    timer = setTimeout(() => (typed = ""), 1000);
    // The same letter again and again goes through every row that starts with it.
    const search = [...typed].every((char) => char === typed[0]) ? typed[0] : typed;
    const from = current ? all.indexOf(current) + (search.length === 1 ? 1 : 0) : 0;
    const order = [...all.slice(from), ...all.slice(0, from)];
    order.find((item) => (item.dataset.text ?? item.textContent ?? "").trim().toLowerCase().startsWith(search))?.focus();
  };
  const onMove = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    const item = (event.target as Element).closest<HTMLElement>(selector);
    if (item && !item.hasAttribute("data-disabled")) {
      if (document.activeElement !== item) item.focus({ preventScroll: true });
    } else if (item === null || item.hasAttribute("data-disabled")) content.focus({ preventScroll: true });
  };
  const onLeave = (event: PointerEvent) => event.pointerType !== "touch" && content.focus({ preventScroll: true });
  const mark = (event: FocusEvent) => {
    const item = (event.target as Element).closest?.<HTMLElement>(selector);
    item?.toggleAttribute("data-highlighted", event.type === "focusin");
  };
  content.addEventListener("keydown", onKeyDown);
  content.addEventListener("pointermove", onMove);
  content.addEventListener("pointerleave", onLeave);
  content.addEventListener("focusin", mark);
  content.addEventListener("focusout", mark);
  return () => {
    clearTimeout(timer);
    content.removeEventListener("keydown", onKeyDown);
    content.removeEventListener("pointermove", onMove);
    content.removeEventListener("pointerleave", onLeave);
    content.removeEventListener("focusin", mark);
    content.removeEventListener("focusout", mark);
  };
}

// ---------------------------------------------------------------------------------------------------- open, close

/** Opens or closes a part with a height that animates (`--radix-collapsible-content-height`). */
export function setCollapsed(content: HTMLElement, isOpen: boolean, animate = true) {
  if (isOpen) content.hidden = false;
  content.dataset.state = isOpen ? "open" : "closed";
  content.style.setProperty("animation-name", "none");
  content.style.setProperty("--radix-collapsible-content-height", `${content.getBoundingClientRect().height}px`);
  if (animate) content.style.removeProperty("animation-name");
  if (!isOpen) afterMotion(content, () => content.dataset.state === "closed" && (content.hidden = true));
}

// ------------------------------------------------------------------------------------------------------- slider

/** The number under a pointer on a slider, on the nearest step. */
export function sliderValue(track: Element, event: { clientX: number; clientY: number }, o: { min: number; max: number; step: number; vertical?: boolean }) {
  const box = track.getBoundingClientRect();
  const rtl = !o.vertical && getComputedStyle(track).direction === "rtl";
  const part = o.vertical ? (box.bottom - event.clientY) / (box.height || 1) : (event.clientX - box.left) / (box.width || 1);
  return snap(o.min + (rtl ? 1 - part : part) * (o.max - o.min), o);
}
export function snap(value: number, { min, max, step }: { min: number; max: number; step: number }) {
  const decimals = (String(step).split(".")[1] ?? "").length;
  return Number(Math.min(max, Math.max(min, min + Math.round((value - min) / step) * step)).toFixed(decimals));
}
/** The number a key gives a slider thumb, or nothing. */
export function sliderKey(event: KeyboardEvent, value: number, o: { min: number; max: number; step: number }) {
  const big = o.step * 10;
  const by = { ArrowRight: o.step, ArrowUp: o.step, ArrowLeft: -o.step, ArrowDown: -o.step, PageUp: big, PageDown: -big }[event.key];
  if (event.key === "Home") return o.min;
  if (event.key === "End") return o.max;
  return by === undefined ? undefined : snap(value + (event.shiftKey ? Math.sign(by) * big : by), o);
}

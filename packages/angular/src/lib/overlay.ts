import { autoUpdate, computePosition, flip, offset, shift, size, type Placement, type VirtualElement } from "@floating-ui/dom";
import { isPlatformBrowser } from "@angular/common";
import {
  DOCUMENT,
  DestroyRef,
  Directive,
  type EmbeddedViewRef,
  Injector,
  PLATFORM_ID,
  TemplateRef,
  ViewContainerRef,
  afterNextRender,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  model,
  numberAttribute,
  output,
  signal,
  untracked,
} from "@angular/core";
import { hostElement, uid } from "./reactive";

/**
 * What every part that opens over the page shares: Dialog, Popover, menus, Select, Tooltip. `Overlay` holds the state,
 * `*litePortal` puts the panel at the end of the page while it is open, and `Panel` handles focus, Escape, a press
 * outside and the place next to the trigger.
 */

export type Side = "top" | "right" | "bottom" | "left";
export type Align = "start" | "center" | "end";

/** The root of something that opens. */
@Directive()
export abstract class Overlay {
  readonly open = model(false);
  /** The name in the CSS variables of the panel: `--radix-popover-trigger-width`. */
  abstract readonly name: string;
  /** Next to its trigger instead of in the middle of the page. */
  readonly floating: boolean = true;
  /** Classes of the layer behind the panel. */
  scrim: string | null = null;
  /** Another place for the panel than the end of the page. */
  readonly container?: () => HTMLElement | null;
  readonly id = uid();
  readonly trigger = signal<HTMLElement | null>(null);
  readonly anchor = signal<Element | VirtualElement | null>(null);
  readonly state = computed<string>(() => (this.open() ? "open" : "closed"));

  setOpen(open: boolean) {
    if (open !== untracked(this.open)) this.open.set(open);
  }
  toggle() {
    this.setOpen(!untracked(this.open));
  }
}

/** Shows the panel it is on at the end of the page while its root is open: `<div *litePortal litePopoverContent>`. */
@Directive({ selector: "[litePortal]" })
export class Portal {
  private readonly root = inject(Overlay);
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
  private readonly views = inject(ViewContainerRef);
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private view?: EmbeddedViewRef<unknown>;
  private added: HTMLElement[] = [];
  private turn = 0;

  constructor() {
    // A page made on the server has no open panels: they need the size of the screen.
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;
    effect(() => {
      const open = this.root.open();
      untracked(() => (open ? this.show() : this.hide()));
    });
    inject(DestroyRef).onDestroy(() => this.remove());
  }

  private show() {
    this.turn += 1;
    if (this.view) return this.mark("open");
    const { body } = this.document;
    let parent = this.root.container?.() ?? body;
    if (this.root.scrim) {
      const scrim = this.document.createElement("div");
      scrim.className = this.root.scrim;
      scrim.dataset["slot"] = `${this.root.name}-overlay`;
      scrim.setAttribute("aria-hidden", "true");
      body.append(scrim);
      this.added.push(scrim);
    }
    if (this.root.floating) {
      parent = this.document.createElement("div");
      parent.dataset["litePopper"] = "";
      // Out of sight until its place is known.
      parent.style.cssText = "position:fixed;left:0;top:0;min-width:max-content;transform:translate(0,-200%)";
      body.append(parent);
      this.added.push(parent);
    }
    this.view = this.views.createEmbeddedView(this.template);
    parent.append(...(this.view.rootNodes as Node[]));
    this.mark("open");
  }
  private mark(state: string) {
    for (const element of this.added) element.dataset["state"] = state;
  }

  /** Closes after the closing animation. */
  private hide() {
    if (!this.view) return;
    const turn = (this.turn += 1);
    this.mark("closed");
    const elements = [...this.added, ...(this.view.rootNodes as Node[])].filter((node): node is HTMLElement => node.nodeType === 1);
    afterNextRender(
      () => {
        const playing = elements.flatMap((element) => element.getAnimations?.() ?? []);
        const done = () => turn === this.turn && this.remove();
        if (playing.length) void Promise.allSettled(playing.map((animation) => animation.finished)).then(done);
        else done();
      },
      { injector: this.injector },
    );
  }
  private remove() {
    this.view?.destroy();
    this.view = undefined;
    for (const element of this.added) element.remove();
    this.added = [];
  }
}

/** Puts what it is on at the end of the page, in front of everything: `<div *liteBody class="fixed …">`. */
@Directive({ selector: "[liteBody]" })
export class Body {
  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;
    const view = inject(ViewContainerRef).createEmbeddedView(inject<TemplateRef<unknown>>(TemplateRef));
    const nodes = view.rootNodes as ChildNode[];
    inject(DOCUMENT).body.append(...nodes);
    inject(DestroyRef).onDestroy(() => nodes.forEach((node) => node.remove()));
  }
}

// ------------------------------------------------------------------ layers

type Layer = {
  element: HTMLElement;
  modal: boolean;
  trigger: () => Element | null;
  escape: (event: KeyboardEvent) => void;
  outside: (event: PointerEvent | FocusEvent) => void;
};
const layers: Layer[] = [];

const inside = (layer: Layer, target: Node) => layer.element.contains(target) || Boolean(layer.trigger()?.contains(target));

function onPointerDown(event: PointerEvent) {
  for (const layer of [...layers].reverse()) {
    if (inside(layer, event.target as Node)) return;
    layer.outside(event);
    if (layer.modal) return;
  }
}
function onFocusIn(event: FocusEvent) {
  const top = layers[layers.length - 1];
  if (top && !top.modal && !inside(top, event.target as Node)) top.outside(event);
}
function onEscape(event: KeyboardEvent) {
  if (event.key === "Escape" && !event.isComposing) layers[layers.length - 1]?.escape(event);
}
function addLayer(layer: Layer) {
  const { ownerDocument } = layer.element;
  if (!layers.length) {
    ownerDocument.addEventListener("pointerdown", onPointerDown, true);
    ownerDocument.addEventListener("focusin", onFocusIn);
    ownerDocument.addEventListener("keydown", onEscape);
  }
  layers.push(layer);
  return () => {
    layers.splice(layers.indexOf(layer), 1);
    if (layers.length) return;
    ownerDocument.removeEventListener("pointerdown", onPointerDown, true);
    ownerDocument.removeEventListener("focusin", onFocusIn);
    ownerDocument.removeEventListener("keydown", onEscape);
  };
}

// ------------------------------------------------------------------ the page behind a modal panel

let locks = 0;
let unlock = () => {};

/** No scrolling and no presses on the page behind; its width stays the same when the scrollbar goes. */
function lockPage(document: Document) {
  locks += 1;
  if (locks === 1) {
    const { body, documentElement } = document;
    const before = { overflow: body.style.overflow, paddingRight: body.style.paddingRight, pointerEvents: body.style.pointerEvents };
    const bar = window.innerWidth - documentElement.clientWidth;
    if (bar > 0) body.style.paddingRight = `${parseFloat(getComputedStyle(body).paddingRight) + bar}px`;
    body.style.overflow = "hidden";
    body.style.pointerEvents = "none";
    unlock = () => Object.assign(body.style, before);
  }
  return () => {
    locks -= 1;
    if (locks === 0) unlock();
  };
}

/** Hides everything but the panel from screen readers. */
function hideOthers(panel: HTMLElement) {
  const { body } = panel.ownerDocument;
  // What is read out by itself, such as a toast, goes on being read out: only what is around it hides.
  const kept = [panel, ...body.querySelectorAll("[aria-live],script,style")];
  const around = (parent: Element): Element[] =>
    [...parent.children].flatMap((element) => {
      if (kept.includes(element)) return [];
      return kept.some((one) => element.contains(one)) ? around(element) : [element];
    });
  const hidden = around(body).filter((element) => !element.hasAttribute("aria-hidden"));
  for (const element of hidden) element.setAttribute("aria-hidden", "true");
  return () => {
    for (const element of hidden) element.removeAttribute("aria-hidden");
  };
}

const TABBABLE =
  'a[href],button,input,select,textarea,summary,iframe,audio[controls],video[controls],[contenteditable]:not([contenteditable="false"]),[tabindex]';

export function tabbable(parent: Element): HTMLElement[] {
  return [...parent.querySelectorAll<HTMLElement>(TABBABLE)].filter(
    (element) =>
      element.tabIndex >= 0 &&
      !element.matches(':disabled,input[type="hidden"]') &&
      !element.closest("[inert],[hidden]") &&
      element.getClientRects().length > 0 &&
      getComputedStyle(element).visibility !== "hidden",
  );
}

// ------------------------------------------------------------------ the panel

/** An event of a panel, which its outputs give out: it is never sent to the page, so it is told what it belongs to. */
function preventable(name: string, element: HTMLElement) {
  const event = new Event(name, { cancelable: true });
  Object.defineProperties(event, { target: { value: element }, currentTarget: { value: element } });
  return event;
}

/** The part of an `Overlay` that opens. The components of Lite extend it with their role and classes. */
@Directive({ host: { "[attr.data-state]": "root.state()", "[attr.id]": "id()", "(keydown)": "onTab($event)" } })
export abstract class Panel {
  protected readonly root = inject(Overlay);
  protected readonly element = hostElement();
  protected readonly destroyRef = inject(DestroyRef);
  /** Keeps focus in the panel and the page behind it still. */
  protected isModal = () => false;
  /** Focus goes into the panel when it opens. */
  protected takesFocus = true;

  readonly ownId = input<string>(undefined, { alias: "id" });
  protected readonly id = computed(() => this.ownId() ?? this.root.id);
  /** Before focus moves in. Call `preventDefault()` to place it yourself. */
  readonly openAutoFocus = output<Event>();
  /** Before focus goes back to the trigger. */
  readonly closeAutoFocus = output<Event>();
  readonly escapeKeyDown = output<KeyboardEvent>();
  /** A press outside. Call `preventDefault()` to stay open. */
  readonly pointerDownOutside = output<PointerEvent>();
  /** A press or focus outside. Call `preventDefault()` to stay open. */
  readonly interactOutside = output<PointerEvent | FocusEvent>();

  constructor() {
    const { ownerDocument } = this.element;
    let before: HTMLElement | null = null;
    let undo: (() => void)[] = [];

    const enter = () => {
      before = ownerDocument.activeElement as HTMLElement | null;
      const modal = this.isModal();
      this.element.style.pointerEvents = "auto";
      undo = [
        addLayer({
          element: this.element,
          modal,
          trigger: this.root.trigger,
          escape: (event) => this.dismiss(event, () => this.escapeKeyDown.emit(event)),
          outside: (event) => this.outside(event),
        }),
      ];
      if (modal) undo.push(lockPage(ownerDocument), hideOthers(this.element));
      if (!this.takesFocus) return;
      const event = preventable("openAutoFocus", this.element);
      this.openAutoFocus.emit(event);
      if (!event.defaultPrevented) this.focusFirst();
    };
    const leave = () => {
      if (!undo.length) return;
      for (const step of undo) step();
      undo = [];
      this.element.style.pointerEvents = "none";
      if (!this.takesFocus) return;
      const event = preventable("closeAutoFocus", this.element);
      // An output can't speak any more once its component is gone.
      if (!this.destroyRef.destroyed) this.closeAutoFocus.emit(event);
      const { activeElement } = ownerDocument;
      // Focus that already went elsewhere, with a click on another field, stays there.
      const lost = !activeElement || activeElement === ownerDocument.body || this.element.contains(activeElement);
      if (!event.defaultPrevented && lost) (this.root.trigger() ?? before)?.focus({ preventScroll: true });
    };

    let entered = false;
    afterNextRender(() => {
      entered = true;
      if (untracked(this.root.open)) enter();
    });
    effect(() => {
      const open = this.root.open();
      if (entered) untracked(() => (open ? !undo.length && enter() : leave()));
    });
    this.destroyRef.onDestroy(leave);
  }

  protected focusFirst() {
    (tabbable(this.element)[0] ?? this.element).focus({ preventScroll: true });
  }
  protected outside(event: PointerEvent | FocusEvent) {
    this.dismiss(event, () => {
      if (event.type === "pointerdown") this.pointerDownOutside.emit(event as PointerEvent);
      this.interactOutside.emit(event);
    });
  }
  private dismiss(event: Event, tell: () => void) {
    // The handlers of the caller decide; what the page did with the event before does not count.
    const { defaultPrevented } = event;
    if (event.type === "keydown" && defaultPrevented) return;
    let kept = false;
    const prevent = event.preventDefault.bind(event);
    event.preventDefault = () => {
      kept = true;
      if (event.type !== "pointerdown") prevent();
    };
    tell();
    event.preventDefault = prevent;
    if (kept) return;
    if (event.type === "keydown") event.preventDefault();
    this.root.setOpen(false);
  }

  /** In a modal panel, Tab goes around. */
  protected onTab(event: KeyboardEvent) {
    if (event.key !== "Tab" || !this.isModal() || event.defaultPrevented) return;
    const stops = tabbable(this.element);
    const { activeElement } = this.element.ownerDocument;
    if (!stops.length) return event.preventDefault();
    const [first, last] = [stops[0], stops[stops.length - 1]];
    if (event.shiftKey ? activeElement === first || activeElement === this.element : activeElement === last) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  }
}

/** A panel that opens next to its trigger. */
@Directive()
export abstract class FloatingPanel extends Panel {
  /** Where it opens, seen from the trigger. It goes to the other side when there is no room. */
  readonly side = input<Side>("bottom");
  readonly align = input<Align>("center");
  /** Pixels between the trigger and the panel. */
  readonly sideOffset = input(0, { transform: numberAttribute });
  readonly alignOffset = input(0, { transform: numberAttribute });
  /** Pixels to keep free at the edge of the screen. */
  readonly collisionPadding = input(0, { transform: numberAttribute });

  constructor() {
    super();
    afterNextRender(() => this.follow());
  }

  /** Keeps the panel next to its trigger. */
  private follow() {
    const wrapper = this.element.closest<HTMLElement>("[data-lite-popper]");
    if (!wrapper) return;
    let stop = () => {};
    const start = () => {
      stop();
      const anchor = this.root.anchor() ?? this.root.trigger();
      if (!anchor) return;
      wrapper.style.zIndex = getComputedStyle(this.element).zIndex;
      stop = autoUpdate(anchor, wrapper, () => void this.place(anchor, wrapper));
    };
    this.replace = start;
    start();
    this.destroyRef.onDestroy(() => stop());
  }
  /** Follows another anchor from now on. */
  protected replace = () => {};

  private async place(anchor: Element | VirtualElement, wrapper: HTMLElement) {
    const align = this.align();
    const placement = (align === "center" ? this.side() : `${this.side()}-${align}`) as Placement;
    const padding = this.collisionPadding();
    const variable = (name: string, value: string) => this.element.style.setProperty(`--radix-${this.root.name}-${name}`, value);
    const result = await computePosition(anchor, wrapper, {
      strategy: "fixed",
      placement,
      middleware: [
        offset({
          mainAxis: this.sideOffset() + this.arrowSize,
          alignmentAxis: align === "center" ? undefined : this.alignOffset(),
          crossAxis: align === "center" ? this.alignOffset() : 0,
        }),
        flip({ padding }),
        shift({ padding }),
        size({
          padding,
          apply: ({ availableHeight, availableWidth, rects }) => {
            variable("content-available-height", `${Math.floor(availableHeight)}px`);
            variable("content-available-width", `${Math.floor(availableWidth)}px`);
            variable("trigger-width", `${rects.reference.width}px`);
            variable("trigger-height", `${rects.reference.height}px`);
          },
        }),
      ],
    });
    wrapper.style.transform = `translate(${Math.round(result.x)}px, ${Math.round(result.y)}px)`;
    const [side, at = "center"] = result.placement.split("-");
    this.element.dataset["side"] = side;
    this.element.dataset["align"] = at;
    const box = "getBoundingClientRect" in anchor ? anchor.getBoundingClientRect() : null;
    if (box) this.placed(side as Side, box, result);
  }
  protected arrowSize = 0;
  /** After each move, for an arrow. */
  protected placed(_side: Side, _anchor: { x: number; y: number; width: number; height: number }, _at: { x: number; y: number }) {}
}

/** Sets the trigger of an overlay, unless the root got another one. */
export function registerTrigger(root: Overlay, element: HTMLElement) {
  root.trigger.set(element);
  inject(DestroyRef).onDestroy(() => {
    if (untracked(root.trigger) === element) root.trigger.set(null);
  });
}

/** `true` for `disabled` written without a value. */
export const flag = booleanAttribute;

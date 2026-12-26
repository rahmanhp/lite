import { afterMotion, emit, openLayer, type LayerOptions } from "./index";

/**
 * How the scripts of the `.astro` components find their elements: `data-liteds="dialog"` marks the root of a component,
 * `data-liteds-part="dialog-trigger"` its parts. A root starts as soon as it is on the page, also when it comes later (a
 * part that is loaded, a page of Astro's `<ClientRouter />`), and stops when it leaves.
 */
type Setup = (root: HTMLElement) => void | (() => void);

const setups = new Map<string, Setup>();
const live = new Map<HTMLElement, Map<string, void | (() => void)>>();

function start(root: HTMLElement) {
  const running = live.get(root) ?? new Map<string, void | (() => void)>();
  for (const name of root.dataset.liteds!.split(" ")) {
    const setup = setups.get(name);
    if (!setup || running.has(name)) continue;
    running.set(name, undefined);
    live.set(root, running);
    running.set(name, setup(root));
  }
}
const scan = (node: ParentNode) => {
  if (node instanceof HTMLElement && node.dataset.liteds) start(node);
  node.querySelectorAll<HTMLElement>("[data-liteds]").forEach(start);
};

let watching = false;
function watch() {
  if (watching) return;
  watching = true;
  new MutationObserver((changes) => {
    for (const { addedNodes } of changes) for (const node of addedNodes) if (node instanceof Element) scan(node);
    for (const [root, running] of live) {
      if (root.isConnected) continue;
      live.delete(root);
      running.forEach((stop) => stop?.());
    }
  }).observe(document, { childList: true, subtree: true });
}

/** Runs `setup` for every root with this name, now and later. What it returns runs when the root leaves the page. */
export function behavior(name: string, setup: Setup) {
  if (setups.has(name)) return;
  setups.set(name, setup);
  watch();
  scan(document);
}

const nameOf = (part: string) => part.slice(0, part.indexOf("-"));
/** The parts of this root, without those of the same component inside it. */
export const parts = (root: HTMLElement, part: string) =>
  [...root.querySelectorAll<HTMLElement>(`[data-liteds-part~="${part}"]`)].filter((element) => element.closest(`[data-liteds~="${nameOf(part)}"]`) === root);
export const part = (root: HTMLElement, name: string): HTMLElement | undefined => parts(root, name)[0];

/** Calls `run` with the part an event happened in. `preventDefault` in a listener of the page stops it. */
export function onPart<Name extends keyof HTMLElementEventMap>(root: HTMLElement, type: Name, name: string, run: (part: HTMLElement, event: HTMLElementEventMap[Name]) => void) {
  root.addEventListener(type, (event) => {
    if (event.defaultPrevented) return;
    const found = (event.target as Element).closest<HTMLElement>(`[data-liteds-part~="${name}"]`);
    if (found && root.contains(found) && found.closest(`[data-liteds~="${nameOf(name)}"]`) === root) run(found, event);
  });
}

/** The settings a root or a part got on the server. */
export const settings = <T extends object>(element: HTMLElement | undefined): Partial<T> => JSON.parse(element?.dataset.litedsOptions ?? "{}") as Partial<T>;

/**
 * What a script on the page can read and change: `document.querySelector("#terms").liteds.checked = true`. Changes made
 * this way send no event, as with an `<input>`.
 */
export interface Control { open?: boolean; value?: unknown; checked?: boolean | "indeterminate"; pressed?: boolean }
declare global {
  interface Element {
    liteds?: Control;
  }
}
export function control(element: HTMLElement, fields: PropertyDescriptorMap) {
  element.liteds = Object.defineProperties(element.liteds ?? {}, Object.fromEntries(Object.entries(fields).map(([name, field]) => [name, { ...field, enumerable: true, configurable: true }]))) as Control;
}

/** Gives a hidden field its value and tells the form about it. */
export function tellForm(field: HTMLInputElement | HTMLSelectElement | undefined | null, silent = false) {
  if (!field || silent) return;
  field.dispatchEvent(new Event("input", { bubbles: true }));
  field.dispatchEvent(new Event("change", { bubbles: true }));
}
/** Runs when the form around an element is reset. */
export function onReset(element: HTMLElement, run: () => void) {
  const listen = (event: Event) => event.target === element.closest("form") && setTimeout(run);
  document.addEventListener("reset", listen);
  return () => document.removeEventListener("reset", listen);
}

type OverlayOptions = {
  root: HTMLElement;
  content: () => HTMLElement | undefined;
  /** Elements that show the state in `aria-expanded`. */
  triggers?: () => HTMLElement[];
  /** Other elements with a `data-state`. */
  others?: () => HTMLElement[];
  layer: () => LayerOptions;
  /** The word for "open" in `data-state`. */
  state?: () => string;
  onOpened?: (content: HTMLElement) => void | (() => void);
  onClosed?: () => void;
};
/** Opens and closes the layer of a dialog, menu or other panel, with its attributes, events and `liteds.open`. */
export function overlay({ root, content, triggers = () => [], others = () => [], layer, state = () => "open", onOpened, onClosed }: OverlayOptions) {
  let close: ReturnType<typeof openLayer> | undefined;
  let stop: void | (() => void);
  const mark = (open: boolean) => {
    for (const trigger of triggers()) {
      if (trigger.hasAttribute("aria-expanded")) trigger.setAttribute("aria-expanded", String(open));
      trigger.dataset.state = open ? state() : "closed";
    }
    for (const element of [content(), ...others()]) if (element) element.dataset.state = open ? state() : "closed";
  };
  const set = (open: boolean, silent = false) => {
    const panel = content();
    if (open === Boolean(close) || !panel) return;
    if (!silent && !emit(root, "open-change", open)) return;
    if (open) {
      mark(true);
      const shell = panel.closest<HTMLElement>("[data-liteds-layer]")!;
      close = openLayer(shell, panel, layer());
      stop = onOpened?.(panel);
      return;
    }
    const end = close!;
    close = undefined;
    stop?.();
    mark(false);
    end(onClosed);
  };
  control(root, { open: { get: () => Boolean(close), set: (open: boolean) => set(open, true) } });
  return {
    get isOpen() {
      return Boolean(close);
    },
    set,
    stop: () => {
      stop?.();
      close?.(undefined, true);
      close = undefined;
    },
  };
}

export { afterMotion, emit };

import { menuKeys, type Placement } from "@/lib/browser";
import { behavior, control, emit, onPart, overlay, part, parts, settings } from "@/lib/browser/behavior";

const ITEMS = "[role=menuitem], [role=menuitemradio], [role=menuitemcheckbox]";

/** Dropdown Menu and Context Menu. A row sends `liteds:select`; `preventDefault()` on it keeps the menu open. */
behavior("menu", (root) => {
  const { modal = true, open = false } = settings<{ modal: boolean; open: boolean }>(root);
  const trigger = () => part(root, "menu-trigger");
  const content = () => part(root, "menu-content");
  let point: DOMRect | undefined;
  let first: "first" | "last" | undefined;
  const menu = overlay({
    root,
    content,
    triggers: () => [...parts(root, "menu-trigger"), ...parts(root, "menu-area")],
    layer: () => {
      const at = trigger();
      return {
        modal,
        anchor: at ?? { getBoundingClientRect: () => point! },
        placement: { ...(at ? {} : { side: "right", align: "start", sideOffset: 2 }), ...settings<Placement>(content()) },
        focus: content(),
        inside: (target) => !modal && (at?.contains(target) ?? false),
        onDismiss: () => menu.set(false),
      };
    },
    onOpened: (panel) => {
      const stop = menuKeys(panel, ITEMS, settings<{ loop: boolean }>(panel));
      if (first) [...panel.querySelectorAll<HTMLElement>(`:is(${ITEMS}):not([data-disabled])`)].at(first === "first" ? 0 : -1)?.focus({ preventScroll: true });
      first = undefined;
      return stop;
    },
  });
  onPart(root, "click", "menu-trigger", (_, event) => {
    // A press from the keyboard has no pointer: the first row is chosen then.
    first = event.detail === 0 ? "first" : undefined;
    menu.set(!menu.isOpen);
  });
  onPart(root, "keydown", "menu-trigger", (_, event) => {
    if (event.key !== "ArrowDown") return;
    event.preventDefault();
    first = "first";
    menu.set(true);
  });
  onPart(root, "click", "menu-item", (item, event) => {
    if (item.hasAttribute("data-disabled")) return event.preventDefault();
    if (item.role === "menuitemcheckbox") check(item, item.getAttribute("aria-checked") !== "true");
    if (item.role === "menuitemradio") {
      const group = item.closest<HTMLElement>('[data-liteds-part~="menu-radio"]') ?? root;
      group.querySelectorAll<HTMLElement>("[role=menuitemradio]").forEach((other) => mark(other, other === item));
      emit(group, "value-change", item.dataset.value);
    }
    if (emit(item, "select", item.dataset.value ?? item.textContent?.trim())) menu.set(false);
  });
  const mark = (item: HTMLElement, on: boolean) => {
    item.setAttribute("aria-checked", String(on));
    item.dataset.state = on ? "checked" : "unchecked";
    item.querySelectorAll<HTMLElement>('[data-liteds-part~="menu-indicator"]').forEach((icon) => (icon.hidden = !on));
  };
  const check = (item: HTMLElement, on: boolean) => {
    if (emit(item, "checked-change", on)) mark(item, on);
  };
  for (const item of parts(root, "menu-item"))
    if (item.role === "menuitemcheckbox") control(item, { checked: { get: () => item.getAttribute("aria-checked") === "true", set: (on: boolean) => mark(item, on) } });

  // The area of a context menu: a right click, the menu key or a long press.
  let timer: ReturnType<typeof setTimeout> | undefined;
  const at = (x: number, y: number) => {
    point = new DOMRect(x, y, 0, 0);
    menu.set(false);
    menu.set(true);
  };
  onPart(root, "contextmenu", "menu-area", (area, event) => {
    if (area.hasAttribute("data-disabled")) return;
    clearTimeout(timer);
    event.preventDefault();
    at(event.clientX, event.clientY);
  });
  onPart(root, "pointerdown", "menu-area", (area, event) => {
    if (area.hasAttribute("data-disabled") || event.pointerType === "mouse") return;
    clearTimeout(timer);
    timer = setTimeout(at, 700, event.clientX, event.clientY);
  });
  for (const type of ["pointermove", "pointercancel", "pointerup"]) root.addEventListener(type, () => clearTimeout(timer));
  if (open) menu.set(true, true);
  return () => {
    clearTimeout(timer);
    menu.stop();
  };
});

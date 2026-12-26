import { afterMotion, roving } from "@/lib/browser";
import { behavior, control, emit, part, parts, settings } from "@/lib/browser/behavior";

behavior("nav", (root) => {
  const { delay = 200, value: first = "" } = settings<{ delay: number; value: string }>(root);
  const viewport = part(root, "nav-viewport");
  if (viewport) viewport.append(...parts(root, "nav-content"));
  const triggers = () => parts(root, "nav-trigger");
  let value = "";
  let timer: ReturnType<typeof setTimeout> | undefined;
  let opened = 0;

  const show = (next: string) => {
    value = next;
    for (const trigger of triggers()) {
      const on = trigger.dataset.value === next;
      trigger.dataset.state = on ? "open" : "closed";
      trigger.setAttribute("aria-expanded", String(on));
    }
    if (!viewport) return;
    viewport.dataset.state = next ? "open" : "closed";
    if (!next) return afterMotion(viewport, () => !value && (viewport.hidden = true));
    viewport.hidden = false;
    for (const content of parts(root, "nav-content")) {
      content.hidden = content.dataset.value !== next;
      if (content.hidden) continue;
      viewport.style.setProperty("--radix-navigation-menu-viewport-width", `${content.offsetWidth}px`);
      viewport.style.setProperty("--radix-navigation-menu-viewport-height", `${content.offsetHeight}px`);
    }
  };
  const set = (next: string) => {
    clearTimeout(timer);
    if (next !== value && emit(root, "value-change", next)) show(next);
  };
  const later = (next: string) => {
    clearTimeout(timer);
    timer = setTimeout(set, next && value ? 0 : delay, next);
  };
  for (const trigger of triggers()) {
    const own = trigger.dataset.value!;
    trigger.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "mouse") return;
      opened = Date.now();
      later(own);
    });
    trigger.addEventListener("pointerleave", (event) => event.pointerType === "mouse" && later(""));
    trigger.addEventListener("click", (event) => {
      // The pointer just opened it: a click then keeps it open.
      if (event.defaultPrevented || (value === own && Date.now() - opened < 400)) return;
      set(value === own ? "" : own);
    });
  }
  viewport?.addEventListener("pointerenter", () => clearTimeout(timer));
  viewport?.addEventListener("pointerleave", (event) => event.pointerType === "mouse" && later(""));
  viewport?.addEventListener("click", (event) => (event.target as Element).closest("a[href]") && set(""));
  const onKey = (event: KeyboardEvent) => {
    if (event.key !== "Escape" || !value) return;
    triggers().find((trigger) => trigger.dataset.value === value)?.focus();
    set("");
  };
  const onPress = (event: PointerEvent) => value && !root.contains(event.target as Node) && set("");
  document.addEventListener("keydown", onKey);
  document.addEventListener("pointerdown", onPress);
  control(root, { value: { get: () => value, set: show } });
  if (first) show(first);
  const list = part(root, "nav-list");
  const stop = list && roving(list, '[data-liteds-part~="nav-stop"]', { orientation: "horizontal", loop: false });
  return () => {
    clearTimeout(timer);
    stop?.();
    document.removeEventListener("keydown", onKey);
    document.removeEventListener("pointerdown", onPress);
  };
});

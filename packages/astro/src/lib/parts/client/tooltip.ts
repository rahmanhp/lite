import type { Placement } from "@/lib/browser";
import { behavior, overlay, part, settings } from "@/lib/browser/behavior";

let last = 0;

behavior("tooltip", (root) => {
  const { delay = 700, skip = 300 } = settings<{ delay: number; skip: number }>(root);
  const trigger = part(root, "tooltip-trigger");
  const content = part(root, "tooltip-content");
  if (!trigger || !content) return;
  let instant = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let pressed = false;
  const describe = (on: boolean) => {
    const ids = (trigger.getAttribute("aria-describedby") ?? "").split(" ").filter((id) => id && id !== content.id);
    if (on) ids.push(content.id);
    if (ids.length) trigger.setAttribute("aria-describedby", ids.join(" "));
    else trigger.removeAttribute("aria-describedby");
  };
  const panel = overlay({
    root,
    content: () => content,
    triggers: () => [trigger],
    state: () => (instant ? "instant-open" : "delayed-open"),
    layer: () => ({ anchor: trigger, placement: { side: "top", ...settings<Placement>(content) }, focus: false, onDismiss: () => set(false) }),
  });
  const set = (open: boolean) => {
    clearTimeout(timer);
    panel.set(open);
    describe(panel.isOpen);
    if (!open) last = Date.now();
  };
  const show = (now: boolean) => {
    clearTimeout(timer);
    instant = now || Date.now() - last < skip;
    if (instant) set(true);
    else timer = setTimeout(set, delay, true);
  };
  const hide = () => {
    clearTimeout(timer);
    // A moment to move the pointer from the trigger onto the tooltip.
    timer = setTimeout(set, 80, false);
  };
  trigger.addEventListener("pointerenter", (event) => event.pointerType !== "touch" && show(false));
  trigger.addEventListener("pointerleave", hide);
  trigger.addEventListener("pointerdown", () => {
    pressed = true;
    setTimeout(() => (pressed = false));
    hide();
  });
  trigger.addEventListener("focus", () => !pressed && show(true));
  trigger.addEventListener("blur", hide);
  content.addEventListener("pointerenter", () => clearTimeout(timer));
  content.addEventListener("pointerleave", hide);
  return () => {
    clearTimeout(timer);
    panel.stop();
  };
});

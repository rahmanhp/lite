import type { Placement } from "@/lib/browser";
import { behavior, overlay, part, parts, settings } from "@/lib/browser/behavior";

behavior("hovercard", (root) => {
  const { openDelay = 700, closeDelay = 300 } = settings<{ openDelay: number; closeDelay: number }>(root);
  const trigger = part(root, "hovercard-trigger");
  const content = part(root, "hovercard-content");
  if (!trigger || !content) return;
  const panel = overlay({
    root,
    content: () => content,
    triggers: () => parts(root, "hovercard-trigger"),
    layer: () => ({ anchor: trigger, placement: settings<Placement>(content), focus: false, onDismiss: () => panel.set(false) }),
  });
  let timer: ReturnType<typeof setTimeout> | undefined;
  const later = (open: boolean) => {
    clearTimeout(timer);
    timer = setTimeout(() => panel.set(open), open ? openDelay : closeDelay);
  };
  for (const element of [trigger, content]) {
    element.addEventListener("pointerenter", (event) => event.pointerType !== "touch" && later(true));
    element.addEventListener("pointerleave", (event) => event.pointerType !== "touch" && later(false));
  }
  trigger.addEventListener("focus", () => later(true));
  trigger.addEventListener("blur", () => later(false));
  return () => {
    clearTimeout(timer);
    panel.stop();
  };
});

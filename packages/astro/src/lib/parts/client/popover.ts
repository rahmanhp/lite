import type { Placement } from "@/lib/browser";
import { behavior, onPart, overlay, part, parts, settings } from "@/lib/browser/behavior";

behavior("popover", (root) => {
  const { modal = false, open = false } = settings<{ modal: boolean; open: boolean }>(root);
  const trigger = () => part(root, "popover-trigger");
  const content = () => part(root, "popover-content");
  const panel = overlay({
    root,
    content,
    triggers: () => parts(root, "popover-trigger"),
    layer: () => ({
      modal,
      anchor: part(root, "popover-anchor") ?? trigger(),
      placement: settings<Placement>(content()),
      inside: (target) => trigger()?.contains(target) ?? false,
      onDismiss: () => panel.set(false),
    }),
  });
  onPart(root, "click", "popover-trigger", () => panel.set(!panel.isOpen));
  onPart(root, "click", "popover-close", () => panel.set(false));
  if (open) panel.set(true, true);
  return panel.stop;
});

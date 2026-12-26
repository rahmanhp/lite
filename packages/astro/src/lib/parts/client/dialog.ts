import { behavior, onPart, overlay, part, parts, settings } from "@/lib/browser/behavior";

/** Dialog, Alert Dialog, Sheet and Nav Drawer. */
behavior("dialog", (root) => {
  const { modal = true, alert = false, open = false } = settings<{ modal: boolean; alert: boolean; open: boolean }>(root);
  const content = () => part(root, "dialog-content");
  const panel = overlay({
    root,
    content,
    triggers: () => parts(root, "dialog-trigger"),
    others: () => parts(root, "dialog-overlay"),
    layer: () => ({
      modal,
      // An alert starts on Cancel, the safe answer.
      focus: alert ? part(root, "dialog-cancel") : undefined,
      onDismiss: (reason) => {
        if (reason === "escape" || !alert) panel.set(false);
      },
    }),
  });
  // Only names what is there.
  const box = content();
  for (const name of ["aria-labelledby", "aria-describedby"]) if (box && !document.getElementById(box.getAttribute(name) ?? "")) box.removeAttribute(name);
  onPart(root, "click", "dialog-trigger", () => panel.set(!panel.isOpen));
  onPart(root, "click", "dialog-close", () => panel.set(false));
  if (open) panel.set(true, true);
  return panel.stop;
});

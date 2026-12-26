import { roving, type Orientation } from "@/lib/browser";
import { behavior, control, emit, onPart, part, parts, settings } from "@/lib/browser/behavior";

behavior("tabs", (root) => {
  const { orientation = "horizontal" } = settings<{ orientation: Orientation }>(root);
  const value = () => parts(root, "tabs-trigger").find((tab) => tab.dataset.state === "active")?.dataset.value ?? "";
  const set = (next: string, silent = false) => {
    if (next === value() || (!silent && !emit(root, "value-change", next))) return;
    for (const tab of parts(root, "tabs-trigger")) {
      const on = tab.dataset.value === next;
      tab.setAttribute("aria-selected", String(on));
      tab.dataset.state = on ? "active" : "inactive";
      tab.tabIndex = on ? 0 : -1;
    }
    for (const panel of parts(root, "tabs-content")) {
      const on = panel.dataset.value === next;
      panel.hidden = !on;
      panel.dataset.state = on ? "active" : "inactive";
      panel.style.removeProperty("animation-duration");
    }
  };
  onPart(root, "click", "tabs-trigger", (tab) => set(tab.dataset.value!));
  control(root, { value: { get: value, set: (next: string) => set(next, true) } });
  const list = part(root, "tabs-list");
  // A tab opens as soon as it gets the focus from an arrow key.
  return list && roving(list, "[role=tab]", { orientation, onMove: (tab) => tab.click() });
});

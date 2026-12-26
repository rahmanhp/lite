import { roving, setCollapsed, type Orientation } from "@/lib/browser";
import { behavior, control, emit, onPart, part, parts, settings } from "@/lib/browser/behavior";

/** Collapsible and Accordion: parts that open with an animated height. */
const mark = (open: boolean, ...elements: (HTMLElement | undefined)[]) => {
  for (const element of elements) {
    if (!element) continue;
    element.dataset.state = open ? "open" : "closed";
    if (element.hasAttribute("aria-expanded")) element.setAttribute("aria-expanded", String(open));
  }
};

behavior("collapsible", (root) => {
  const isOpen = () => root.dataset.state === "open";
  const set = (open: boolean, silent = false) => {
    if (open === isOpen() || (!silent && !emit(root, "open-change", open))) return;
    mark(open, root, ...parts(root, "collapsible-trigger"));
    const content = part(root, "collapsible-content");
    if (content) setCollapsed(content, open);
  };
  onPart(root, "click", "collapsible-trigger", () => set(!isOpen()));
  control(root, { open: { get: isOpen, set: (open: boolean) => set(open, true) } });
});

behavior("accordion", (root) => {
  const { type = "single", collapsible = false, orientation = "vertical" } = settings<{ type: "single" | "multiple"; collapsible: boolean; orientation: Orientation }>(root);
  const items = () => parts(root, "accordion-item");
  const value = () => items().filter((item) => item.dataset.state === "open").map((item) => item.dataset.value!);
  const set = (next: string[], silent = false) => {
    if (!silent && !emit(root, "value-change", type === "single" ? (next[0] ?? "") : next)) return;
    for (const item of items()) {
      const open = next.includes(item.dataset.value!);
      const inside = (name: string) => parts(root, name).filter((element) => element.closest('[data-liteds-part~="accordion-item"]') === item);
      const [trigger] = inside("accordion-trigger");
      if (type === "single" && !collapsible && trigger) {
        if (open) trigger.setAttribute("aria-disabled", "true");
        else trigger.removeAttribute("aria-disabled");
      }
      if (open === (item.dataset.state === "open")) continue;
      mark(open, item, trigger, ...inside("accordion-header"));
      inside("accordion-content").forEach((content) => setCollapsed(content, open));
    }
  };
  onPart(root, "click", "accordion-trigger", (trigger) => {
    const own = trigger.closest<HTMLElement>('[data-liteds-part~="accordion-item"]')!.dataset.value!;
    const now = value();
    if (type === "multiple") set(now.includes(own) ? now.filter((other) => other !== own) : [...now, own]);
    else if (!now.includes(own)) set([own]);
    else if (collapsible) set([]);
  });
  control(root, { value: { get: () => (type === "single" ? (value()[0] ?? "") : value()), set: (next: string | string[]) => set([next].flat().filter(Boolean), true) } });
  return roving(root, '[data-liteds-part~="accordion-trigger"]', { orientation, tab: false });
});

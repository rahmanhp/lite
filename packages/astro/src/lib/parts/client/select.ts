import { menuKeys, type Placement } from "@/lib/browser";
import { behavior, control, emit, onPart, onReset, overlay, part, parts, settings, tellForm } from "@/lib/browser/behavior";

behavior("select", (root) => {
  const { open = false } = settings<{ open: boolean }>(root);
  const trigger = part(root, "select-trigger");
  const content = part(root, "select-content");
  const field = root.querySelector<HTMLSelectElement>(':scope > select[aria-hidden="true"]');
  if (!trigger || !content) return;
  const shown = part(root, "select-value");
  const empty = shown?.querySelector<HTMLElement>("[data-placeholder-text]")?.cloneNode(true);
  const options = () => parts(root, "select-option");
  let value = root.dataset.value ?? "";
  const initial = value;

  const show = (next: string) => {
    value = next;
    root.dataset.value = next;
    trigger.toggleAttribute("data-placeholder", next === "");
    let words: Node | undefined = empty;
    for (const option of options()) {
      const on = option.dataset.value === next;
      option.setAttribute("aria-selected", String(on));
      option.dataset.state = on ? "checked" : "unchecked";
      option.querySelectorAll<HTMLElement>('[data-liteds-part~="select-indicator"]').forEach((icon) => (icon.hidden = !on));
      if (on) words = option.querySelector('[data-liteds-part~="select-text"]') ?? undefined;
    }
    if (shown && !shown.hasAttribute("data-fixed")) shown.replaceChildren(...(words === empty ? (empty ? [empty.cloneNode(true)] : []) : [...(words?.childNodes ?? [])].map((node) => node.cloneNode(true))));
    if (field) field.value = next;
  };
  const choose = (next: string) => {
    if (next === value || !emit(root, "value-change", next)) return;
    show(next);
    tellForm(field);
  };
  const list = overlay({
    root,
    content: () => content,
    triggers: () => [trigger],
    layer: () => ({
      modal: true,
      anchor: trigger,
      placement: { align: "start", collisionPadding: 10, ...settings<Placement>(content) },
      focus: options().find((option) => option.getAttribute("aria-selected") === "true") ?? options().find((option) => !option.hasAttribute("data-disabled")) ?? content,
      onDismiss: () => list.set(false),
    }),
    onOpened: (panel) => {
      (document.activeElement as HTMLElement | null)?.scrollIntoView?.({ block: "nearest" });
      return menuKeys(panel, "[role=option]");
    },
  });
  onPart(root, "click", "select-trigger", () => list.set(!list.isOpen));
  onPart(root, "keydown", "select-trigger", (_, event) => {
    if (["ArrowDown", "ArrowUp"].includes(event.key)) {
      event.preventDefault();
      return list.set(true);
    }
    if (event.key.length !== 1 || event.key === " " || event.ctrlKey || event.metaKey) return;
    // A letter picks the next option that starts with it, without opening the list.
    const all = options().filter((option) => !option.hasAttribute("data-disabled") && (option.dataset.text ?? option.textContent ?? "").trim().toLowerCase().startsWith(event.key.toLowerCase()));
    const next = all[(all.findIndex((option) => option.dataset.value === value) + 1) % (all.length || 1)];
    if (next) choose(next.dataset.value!);
  });
  onPart(root, "click", "select-option", (option) => {
    if (option.hasAttribute("data-disabled")) return;
    choose(option.dataset.value!);
    list.set(false);
  });
  control(root, { value: { get: () => value, set: show } });
  const unreset = onReset(root, () => show(initial));
  if (open) list.set(true, true);
  return () => {
    unreset();
    list.stop();
  };
});

import { behavior, control, emit } from "@/lib/browser/behavior";
import { chip, ICON_SHOWN } from "./filter-chips";

/** The look of a chip that is on or off, without touching the classes it got from the page. */
function look(button: HTMLElement, on: boolean) {
  const [now, before] = [chip(on).split(" "), chip(!on).split(" ")];
  button.classList.remove(...before.filter((name) => !now.includes(name)));
  button.classList.add(...now.filter((name) => !before.includes(name)));
}

behavior("filterchip", (button) => {
  const now = () => button.getAttribute("aria-pressed") === "true";
  const show = (on: boolean) => {
    if (on === now()) return;
    button.setAttribute("aria-pressed", String(on));
    look(button, on);
    const icon = button.querySelector<HTMLTemplateElement>(`:scope > [data-liteds-icon-${on ? "on" : "off"}]`);
    const place = button.querySelector<HTMLElement>(":scope > [data-liteds-icon]")!;
    // Without an icon of its own the space closes again.
    ICON_SHOWN.split(" ").forEach((name) => place.classList.toggle(name, Boolean(icon)));
    place.classList.toggle("w-0", !icon);
    place.replaceChildren(...(icon ? [icon.content.cloneNode(true)] : []));
    button.querySelector(":scope > [data-liteds-count]")?.classList.toggle("text-fg-muted", !on);
  };
  button.addEventListener("click", (event) => !event.defaultPrevented && emit(button, "pressed-change", !now()) && show(!now()));
  control(button, { pressed: { get: now, set: show } });
});

behavior("filterchipmenu", (button) => {
  const rows = () => [...(document.getElementById(button.getAttribute("aria-controls")!)?.querySelectorAll<HTMLElement>("[role=menuitemcheckbox]") ?? [])];
  const isOn = (row: HTMLElement) => row.getAttribute("aria-checked") === "true";
  const show = () => {
    const on = rows().filter(isOn);
    look(button, on.length > 0);
    const words = button.querySelector<HTMLElement>("[data-liteds-value]")!;
    words.hidden = !on.length;
    words.textContent = on.length === 1 ? on[0].textContent!.trim() : String(on.length);
  };
  const value = () => rows().filter(isOn).map((row) => row.dataset.value!);
  const menu = button.closest<HTMLElement>('[data-liteds~="menu"]')!;
  // The menu stays open, so people can choose more than one.
  menu.addEventListener("liteds:select", (event) => event.preventDefault());
  menu.addEventListener("liteds:checked-change", (event) => {
    event.stopPropagation();
    const row = event.target as HTMLElement;
    const next = rows()
      .filter((other) => (other === row ? (event as CustomEvent<boolean>).detail : isOn(other)))
      .map((other) => other.dataset.value!);
    if (!emit(button, "value-change", next)) return event.preventDefault();
    queueMicrotask(show);
  });
  control(button, {
    value: {
      get: value,
      set: (next: string[]) => {
        for (const row of rows()) if (row.liteds) row.liteds.checked = next.includes(row.dataset.value!);
        show();
      },
    },
  });
});

behavior("filterchips", (root) => {
  root.addEventListener("click", (event) => {
    if (!(event.target as Element).closest('[data-liteds-part="filterchips-clear"]') || !emit(root, "clear")) return;
    for (const chip of root.querySelectorAll<HTMLElement>('[data-liteds="filterchip"]')) if (chip.liteds) chip.liteds.pressed = false;
    for (const chip of root.querySelectorAll<HTMLElement>('[data-liteds~="filterchipmenu"]')) if (chip.liteds) chip.liteds.value = [];
  });
});

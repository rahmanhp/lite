/**
 * A search field over a list of options: filters while people type, and keeps the focus in the field while the arrow keys
 * move the highlight. It works on the page itself, for the `.astro` and the Preact parts:
 * `[data-command-input]`, `[data-command-list]`, `[role=option]`, `[data-command-group]` and `[data-command-empty]`.
 */

/** How well an option fits what was typed: 0 or `false` hides it. */
export type CommandFilter = (value: string, search: string) => number | boolean;

/** Every word that was typed has to be somewhere in the option, in any order. */
export const defaultFilter: CommandFilter = (value, search) => {
  const text = value.toLowerCase();
  return search
    .toLowerCase()
    .split(/\s+/)
    .every((word) => text.includes(word));
};

let count = 0;
const show = (element: HTMLElement, shown: boolean) => {
  if (element.hidden === !shown) return;
  element.hidden = !shown;
  // Classes such as `flex` would win over the attribute.
  element.style.display = shown ? "" : "none";
};

export function command(root: HTMLElement, options: { filter?: () => CommandFilter | undefined; shouldFilter?: () => boolean } = {}) {
  const field = () => root.querySelector<HTMLInputElement>("[data-command-input]");
  const list = () => root.querySelector<HTMLElement>("[data-command-list]");
  const all = () => [...(list()?.querySelectorAll<HTMLElement>("[role=option]") ?? [])];
  const usable = () => all().filter((option) => !option.hidden && option.getAttribute("aria-disabled") !== "true");
  let active: HTMLElement | null = null;

  const mark = (option: HTMLElement | null, scroll = true) => {
    active = option;
    for (const one of all()) {
      const on = String(one === option);
      if (one.getAttribute("aria-selected") !== on) one.setAttribute("aria-selected", on);
      if (one.dataset.selected !== on) one.dataset.selected = on;
    }
    if (option) {
      option.id ||= `liteds-option-${++count}`;
      field()?.setAttribute("aria-activedescendant", option.id);
      if (scroll) option.scrollIntoView?.({ block: "nearest" });
    } else field()?.removeAttribute("aria-activedescendant");
  };
  const refresh = (first = false) => {
    const search = field()?.value.trim() ?? "";
    const every = search === "" || options.shouldFilter?.() === false;
    const filter = options.filter?.() ?? defaultFilter;
    let found = 0;
    for (const option of all()) {
      const fits = every || Number(filter(option.dataset.value ?? option.textContent?.trim() ?? "", search)) > 0;
      if (fits) found += 1;
      show(option, fits);
    }
    for (const group of root.querySelectorAll<HTMLElement>("[data-command-group]")) show(group, every || Boolean(group.querySelector("[role=option]:not([hidden])")));
    for (const line of root.querySelectorAll<HTMLElement>("[data-command-separator]")) show(line, every);
    for (const empty of root.querySelectorAll<HTMLElement>("[data-command-empty]")) show(empty, found === 0);
    const rows = usable();
    if (first || !active || !rows.includes(active)) mark(rows[0] ?? null);
  };
  const onInput = (event: Event) => event.target === field() && refresh(true);
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.isComposing || event.target !== field()) return;
    const rows = usable();
    const at = active ? rows.indexOf(active) : -1;
    const to: Record<string, HTMLElement | undefined> = { ArrowDown: rows[at + 1], ArrowUp: rows[at - 1], Home: rows[0], End: rows.at(-1) };
    if (event.key === "Enter" && at >= 0) {
      event.preventDefault();
      return rows[at].click();
    }
    if (!(event.key in to) || !rows.length) return;
    event.preventDefault();
    const next = to[event.key];
    if (next) mark(next);
  };
  const onMove = (event: PointerEvent) => {
    const option = (event.target as Element).closest<HTMLElement>("[role=option]");
    if (option && option !== active && option.getAttribute("aria-disabled") !== "true" && list()?.contains(option)) mark(option, false);
  };
  root.addEventListener("input", onInput);
  root.addEventListener("keydown", onKeyDown);
  root.addEventListener("pointermove", onMove);
  // Options can come later, from a server for example.
  const watch = new MutationObserver(() => refresh());
  watch.observe(root, { childList: true, subtree: true });
  refresh();
  return {
    refresh,
    stop() {
      watch.disconnect();
      root.removeEventListener("input", onInput);
      root.removeEventListener("keydown", onKeyDown);
      root.removeEventListener("pointermove", onMove);
    },
  };
}

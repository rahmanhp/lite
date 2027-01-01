/** A field to search one of many fonts: type to filter, arrows and Enter to pick. Looks like the Lite select. */
import { esc } from "../../shared/ui";

/** More rows than this are slow to draw; typing finds the rest. */
const MAX_ROWS = 100;
const GAP = 4;

/** Wires the input and its list. `set` gives the fonts and the ones to show first; `value` is the picked font or "". */
export function fontPicker(input: HTMLInputElement, onChange: (value: string) => void) {
  const field = input.parentElement!;
  const list = document.createElement("div");
  let fonts: string[] = [];
  let shown: string[] = [];
  let picked = "";
  let active = 0;

  list.id = `${input.id}-list`;
  list.className = "menu";
  list.hidden = true;
  list.setAttribute("role", "listbox");
  list.setAttribute("aria-labelledby", input.getAttribute("aria-labelledby") ?? "");
  input.setAttribute("role", "combobox");
  input.setAttribute("aria-autocomplete", "list");
  input.setAttribute("aria-controls", list.id);
  input.setAttribute("aria-expanded", "false");
  field.after(list);

  const options = () => [...list.querySelectorAll<HTMLElement>('[role="option"]')];
  const mark = (index: number, scroll = true) => {
    if (!shown.length) return input.removeAttribute("aria-activedescendant");
    active = Math.min(Math.max(index, 0), shown.length - 1);
    options().forEach((o, i) => o.toggleAttribute("data-active", i === active));
    input.setAttribute("aria-activedescendant", `${list.id}-${active}`);
    if (scroll) options()[active].scrollIntoView({ block: "nearest" });
  };
  const close = () => {
    list.hidden = true;
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
    input.value = picked;
  };
  const draw = (query: string) => {
    const q = query.trim().toLowerCase();
    const has = q ? fonts.filter((f) => f.toLowerCase().includes(q)) : fonts;
    // Names that start with the letters come first.
    const sorted = q ? [...has.filter((f) => f.toLowerCase().startsWith(q)), ...has.filter((f) => !f.toLowerCase().startsWith(q))] : has;
    shown = sorted.slice(0, MAX_ROWS);
    list.innerHTML = shown.length
      ? shown.map((f, i) => `<div id="${list.id}-${i}" role="option" aria-selected="${f === picked}"><span>${esc(f)}</span></div>`).join("")
      : `<div role="option" aria-disabled="true" aria-selected="false" class="none"><span>No font with this name</span></div>`;
    const box = field.getBoundingClientRect();
    const [below, over] = [window.innerHeight - box.bottom - 2 * GAP, box.top - 2 * GAP];
    list.hidden = false;
    list.style.maxHeight = "";
    const up = list.offsetHeight > below && over > below;
    Object.assign(list.style, {
      left: `${box.left}px`,
      width: `${box.width}px`,
      maxHeight: `${Math.min(280, up ? over : below)}px`,
      top: up ? "" : `${box.bottom + GAP}px`,
      bottom: up ? `${window.innerHeight - box.top + GAP}px` : "",
    });
    input.setAttribute("aria-expanded", "true");
    mark(q ? 0 : Math.max(0, shown.indexOf(picked)));
  };
  const pick = (index: number) => {
    const font = shown[index];
    if (!font) return;
    const changed = font !== picked;
    picked = font;
    close();
    if (changed) onChange(font);
  };

  const open = () => {
    if (!list.hidden) return;
    input.select();
    draw("");
  };
  input.addEventListener("click", open);
  input.addEventListener("input", () => draw(input.value));
  input.addEventListener("blur", close);
  input.addEventListener("keydown", (event) => {
    const { key } = event;
    if (list.hidden) {
      if (key !== "ArrowDown" && key !== "ArrowUp" && key !== "Enter") return;
      open();
    } else if (key === "ArrowDown") mark(active + 1);
    else if (key === "ArrowUp") mark(active - 1);
    else if (key === "PageDown") mark(active + 8);
    else if (key === "PageUp") mark(active - 8);
    else if (key === "Enter") pick(active);
    else if (key === "Escape") close();
    else return;
    event.preventDefault();
  });
  // A press on the list keeps the focus in the field.
  list.addEventListener("pointerdown", (event) => event.preventDefault());
  list.addEventListener("mousedown", (event) => event.preventDefault());
  const indexOf = (event: Event) => options().indexOf((event.target as HTMLElement).closest<HTMLElement>('[role="option"]')!);
  list.addEventListener("pointermove", (event) => {
    const index = indexOf(event);
    if (index >= 0 && index !== active) mark(index, false);
  });
  list.addEventListener("click", (event) => pick(indexOf(event)));
  window.addEventListener("resize", close);

  return {
    get value() {
      return picked;
    },
    clear() {
      picked = "";
      close();
    },
    /** Keeps the picked font when it is still there. */
    set(next: string[]) {
      fonts = next;
      if (!fonts.includes(picked)) picked = "";
      close();
    },
  };
}

export const LABELS = {
  tags: "Tags",
  remove: "Remove {tag}",
  removed: "{tag} removed",
  added: "{tag} added",
  exists: "{tag} is already there",
};

/** Keys on a tag's remove button: arrows move, Backspace and Delete remove, any other text goes to the field. */
export function tagKeyDown(event: KeyboardEvent, field: HTMLInputElement | null, remove: () => void) {
  const buttons = Array.from(
    (event.currentTarget as HTMLButtonElement).closest("ul")?.querySelectorAll<HTMLElement>("[data-slot=tag-chip-remove]") ?? [],
  );
  const at = buttons.indexOf(event.currentTarget as HTMLButtonElement);
  if (event.key === "ArrowLeft") buttons[Math.max(0, at - 1)]?.focus();
  else if (event.key === "ArrowRight") (buttons[at + 1] ?? field)?.focus();
  else if (event.key === "Backspace" || event.key === "Delete") {
    (buttons[at - 1] ?? field)?.focus();
    remove();
  } else return;
  event.preventDefault();
}

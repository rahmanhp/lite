import { behavior, emit } from "@/lib/browser/behavior";
import { command, type CommandFilter } from "@/lib/browser/command";

declare global {
  interface HTMLElement {
    /** Set it on a Command to decide yourself which items fit what was typed. By default every word has to be in the item. */
    litedsFilter?: CommandFilter;
  }
}

/** An option sends `liteds:select` with its value; the root sends `liteds:value-change` with what was typed. */
behavior("command", (root) => {
  const search = command(root, { filter: () => root.litedsFilter, shouldFilter: () => root.dataset.litedsFilter !== "off" });
  root.addEventListener("input", (event) => {
    const field = event.target as HTMLInputElement;
    if (field.matches("[data-command-input]")) emit(root, "value-change", field.value);
  });
  root.addEventListener("click", (event) => {
    const option = (event.target as Element).closest<HTMLElement>("[role=option]");
    if (option && !event.defaultPrevented && option.getAttribute("aria-disabled") !== "true") emit(option, "select", option.dataset.value ?? option.textContent?.trim());
  });
  return search.stop;
});

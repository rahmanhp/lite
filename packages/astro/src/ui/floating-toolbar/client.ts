import { behavior, emit, part } from "@/lib/browser/behavior";
import { BAR } from "./floating-toolbar";

behavior("floatingtoolbar", (root) => {
  const text = part(root, "floatingtoolbar-text")!;
  const bar = part(root, "floatingtoolbar-place")!;
  let last = "";
  const update = () => {
    const selection = document.getSelection();
    const words = selection?.toString() ?? "";
    const range = selection?.rangeCount ? selection.getRangeAt(0) : null;
    const inside = Boolean(range && words.trim() && text.contains(range.commonAncestorContainer));
    const now = inside ? words : "";
    if (now !== last) emit(root, "selection-change", now);
    last = now;
    bar.hidden = !inside;
    if (!inside || !range) return;
    const box = range.getBoundingClientRect();
    const home = root.getBoundingClientRect();
    const below = box.top < BAR + 8;
    bar.classList.toggle("mt-2", below);
    bar.classList.toggle("-mt-2", !below);
    bar.classList.toggle("-translate-y-full", !below);
    // Keeps the bar between the two edges of the text.
    const half = bar.offsetWidth / 2;
    bar.style.left = `${Math.max(half, Math.min(root.offsetWidth - half, box.left + box.width / 2 - home.left))}px`;
    bar.style.top = `${(below ? box.bottom : box.top) - home.top}px`;
  };
  // Pressing a button must not take the selection away from the text.
  bar.addEventListener("mousedown", (event) => event.preventDefault());
  root.addEventListener("keydown", (event) => {
    if (bar.hidden) return;
    if (event.key === "Escape") bar.hidden = true;
    if (event.altKey && event.key === "F10") {
      event.preventDefault();
      bar.querySelector<HTMLElement>("button")?.focus();
    }
  });
  document.addEventListener("selectionchange", update);
  window.addEventListener("resize", update);
  return () => {
    document.removeEventListener("selectionchange", update);
    window.removeEventListener("resize", update);
  };
});

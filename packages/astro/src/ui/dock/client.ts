import { behavior } from "@/lib/browser/behavior";
import { isCalm } from "@/lib/browser/motion";
import { REACH } from "./dock";

behavior("dock", (dock) => {
  const magnify = Number(dock.dataset.litedsMagnify);
  // The centers of the items at rest: measured once, because the items move while they grow.
  let centers: { item: HTMLElement; x: number; width: number }[] = [];
  dock.addEventListener("pointerenter", (event) => {
    if (magnify <= 1 || event.pointerType !== "mouse" || isCalm()) return;
    centers = [...dock.querySelectorAll<HTMLElement>("[data-slot=dock-item]")].map((item) => {
      const box = item.getBoundingClientRect();
      return { item, x: box.left + box.width / 2, width: box.width };
    });
  });
  dock.addEventListener("pointermove", (event) => {
    for (const { item, x, width } of centers) {
      const far = Math.min(1, Math.abs(event.clientX - x) / (width * REACH));
      item.style.setProperty("--dock-scale", String(1 + (magnify - 1) * Math.cos((far * Math.PI) / 2) ** 2));
    }
  });
  dock.addEventListener("pointerleave", () => {
    centers.forEach(({ item }) => item.style.removeProperty("--dock-scale"));
    centers = [];
  });
});

import { behavior, emit } from "@/lib/browser/behavior";
import { WIDE } from "./nav-drawer";

/** What the drawer does on top of a dialog: a link inside or a wide window closes it. */
behavior("navdrawer", (drawer) => {
  const root = drawer.closest<HTMLElement>('[data-liteds~="dialog"]')!;
  const close = () => {
    if (root.liteds?.open && emit(root, "open-change", false)) root.liteds.open = false;
  };
  drawer.addEventListener("click", (event) => (event.target as Element).closest("a[href]") && close());
  if (!("closeWhenWide" in drawer.dataset)) return;
  const wide = window.matchMedia(WIDE);
  const check = () => wide.matches && close();
  wide.addEventListener("change", check);
  return () => wide.removeEventListener("change", check);
});

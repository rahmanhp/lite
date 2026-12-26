import { afterMotion, behavior, part } from "@/lib/browser/behavior";
import { isCalm, SETTLE } from "@/lib/browser/motion";
import { RADIUS } from "./morphing-dialog";

const TIME = 380;

/** Moves the dialog out of the card, and back into it. The rest (focus, Escape, the layer) is the dialog's own. */
behavior("morph", (content) => {
  const root = content.closest<HTMLElement>('[data-liteds~="dialog"]')!;
  const card = () => part(root, "dialog-trigger");
  const run = (open: boolean) => {
    const from = card();
    if (!from || isCalm() || !content.animate) return;
    content.getAnimations({ subtree: true }).forEach((animation) => animation.cancel());
    const [small, big] = [from.getBoundingClientRect(), content.getBoundingClientRect()];
    const [dx, dy] = [small.left - big.left, small.top - big.top];
    // Backwards for closing. What is only in the dialog leaves at once.
    const play = (element: HTMLElement, start: Keyframe, end: Keyframe, options: KeyframeAnimationOptions = {}) =>
      element.animate(open ? [start, end] : [end, start], { duration: open ? TIME : TIME * 0.7, easing: SETTLE, fill: open ? "backwards" : "both", ...options });
    const cut = `inset(0 ${Math.max(0, big.width - small.width)}px ${Math.max(0, big.height - small.height)}px 0 round ${RADIUS.borderRadius}px)`;
    play(content, { transform: `translate(${dx}px, ${dy}px)`, clipPath: cut }, { transform: "none", clipPath: `inset(0 0 0 0 round ${RADIUS.borderRadius}px)` });
    for (const piece of content.querySelectorAll<HTMLElement>("[data-liteds-morph]")) {
      const twin = from.querySelector<HTMLElement>(`[data-liteds-morph="${CSS.escape(piece.dataset.litedsMorph!)}"]`);
      if (!twin) continue;
      const [a, b] = [twin.getBoundingClientRect(), piece.getBoundingClientRect()];
      play(
        piece,
        {
          transformOrigin: "0 0",
          transform: `translate(${a.left - small.left - (b.left - big.left)}px, ${a.top - small.top - (b.top - big.top)}px) scale(${a.width / (b.width || 1)}, ${a.height / (b.height || 1)})`,
        },
        { transformOrigin: "0 0", transform: "none" },
      );
    }
    for (const body of content.querySelectorAll<HTMLElement>("[data-liteds-morph-body]"))
      play(body, { opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }, open ? { delay: 120, duration: 250 } : { duration: 100 });
  };
  const watch = new MutationObserver(() => {
    const open = content.dataset.state === "open";
    const from = card();
    run(open);
    // The card is the dialog while it is open.
    if (!from) return;
    if (open) from.style.opacity = "0";
    else afterMotion(content, () => content.dataset.state === "closed" && (from.style.opacity = ""));
  });
  watch.observe(content, { attributes: true, attributeFilter: ["data-state"] });
  return () => watch.disconnect();
});

import { Component, DestroyRef, Directive, computed, effect, forwardRef, inject, input, untracked } from "@angular/core";
import { cancelStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { Overlay } from "@/lib/overlay";
import { hostElement } from "@/lib/reactive";
import { Dialog, DialogClose, DialogName, DialogPanel, DialogTrigger } from "./dialog";
import { isCalm } from "./effect-utils";
import { iconButtonVariants } from "./icon-button";

const spring = (): KeyframeAnimationOptions => ({
  duration: 450,
  easing: getComputedStyle(document.documentElement).getPropertyValue("--ease-spring-snappy") || "ease-out",
  fill: "backwards",
});

/**
 * A card that grows into a dialog and shrinks back into its place. Put a `liteMorphingDialogTrigger` and a
 * `*litePortal liteMorphingDialogContent` in it; the parts with the same `name` in both move from one to the other. It has
 * no element of its own: `<ng-container liteMorphingDialog>`.
 */
@Directive({
  selector: "[liteMorphingDialog]",
  providers: [
    { provide: Overlay, useExisting: forwardRef(() => MorphingDialog) },
    { provide: Dialog, useExisting: forwardRef(() => MorphingDialog) },
  ],
})
export class MorphingDialog extends Dialog {
  private readonly parts = new Set<{ name: () => string; element: HTMLElement }>();
  private panel: HTMLElement | null = null;
  private running: Animation[] = [];

  add(name: () => string, element: HTMLElement) {
    const part = { name, element };
    this.parts.add(part);
    inject(DestroyRef).onDestroy(() => this.parts.delete(part));
  }

  /** From the card to the dialog, or back. */
  morph(panel: HTMLElement, open: boolean) {
    const card = untracked(this.trigger);
    if (!card) return;
    this.panel = panel;
    // Where things are at rest, not in the middle of the last trip.
    for (const animation of this.running) animation.cancel();
    this.running = [];
    card.style.opacity = open ? "0" : "";
    if (isCalm()) return;
    const direction = open ? "normal" : "reverse";
    const options = { ...spring(), direction, fill: "both" } as KeyframeAnimationOptions;
    const [from, to] = [card.getBoundingClientRect(), panel.getBoundingClientRect()];
    // The dialog is cut to the size of the card instead of scaled, so nothing in it is stretched.
    this.running.push(
      panel.animate(
        [
          {
            transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)`,
            clipPath: `inset(0 ${Math.max(0, to.width - from.width)}px ${Math.max(0, to.height - from.height)}px 0 round 12px)`,
          },
          { transform: "none", clipPath: "inset(0 0 0 0 round 12px)" },
        ],
        options,
      ),
    );
    for (const { name, element } of this.parts) {
      if (!panel.contains(element)) continue;
      const other = [...this.parts].find((part) => part.name() === name() && card.contains(part.element));
      if (!other) continue;
      const [a, b] = [other.element.getBoundingClientRect(), element.getBoundingClientRect()];
      const [x, y] = [a.left - from.left - (b.left - to.left), a.top - from.top - (b.top - to.top)];
      const [wide, high] = name() === "title" ? [a.height / b.height, a.height / b.height] : [a.width / b.width, a.height / b.height];
      this.running.push(
        element.animate(
          [
            { transformOrigin: "0 0", transform: `translate(${x}px, ${y}px) scale(${wide}, ${high})` },
            { transformOrigin: "0 0", transform: "none" },
          ],
          options,
        ),
      );
    }
    if (open) for (const animation of this.running) void animation.finished.then(() => animation.cancel()).catch(() => undefined);
  }
  /** The dialog left the page. */
  leave(panel: HTMLElement) {
    if (this.panel !== panel) return;
    this.running = [];
    const card = untracked(this.trigger);
    if (card) card.style.opacity = "";
  }
}

/** The card on the page. The whole card is a button. */
@Directive({
  selector: "[liteMorphingDialogTrigger]",
  host: { "data-slot": "morphing-dialog-trigger", "[style.border-radius.px]": "12", "[class]": "classes()" },
})
export class MorphingDialogTrigger extends DialogTrigger {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "cursor-pointer overflow-hidden border border-line bg-bg text-left text-fg shadow-sm transition-shadow hover:shadow-md",
      this.userClass(),
    ),
  );
}

/** The dialog the card turns into: `<div *litePortal liteMorphingDialogContent>`. It needs a `liteMorphingDialogTitle`. */
@Component({
  selector: "[liteMorphingDialogContent]",
  imports: [DialogClose, Icon],
  host: { "data-slot": "morphing-dialog-content", "[style.border-radius.px]": "12", "[class]": "classes()" },
  template: `
    <ng-content />
    <button liteDialogClose [attr.aria-label]="closeLabel()" [class]="closeClass"><svg [liteIcon]="cancelIcon"></svg></button>
  `,
})
export class MorphingDialogContent extends DialogPanel {
  /** Names the × button. */
  readonly closeLabel = input("Close");
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-120 -translate-x-1/2 -translate-y-1/2 flex-col overflow-y-auto border border-line bg-bg text-fg shadow-lg outline-none",
      this.userClass(),
    ),
  );
  protected readonly closeClass = cn(iconButtonVariants({ variant: "secondary", size: "sm" }), "absolute top-3 right-3 rounded-full");
  protected readonly cancelIcon = cancelStrokeIcon;

  constructor() {
    super();
    const root = inject(MorphingDialog);
    effect(() => {
      const open = root.open();
      // After the panel is on the page, in its place.
      if (open) requestAnimationFrame(() => this.element.isConnected && root.open() && root.morph(this.element, true));
      else untracked(() => root.morph(this.element, false));
    });
    this.destroyRef.onDestroy(() => root.leave(this.element));
  }
}

/** A part that is in both the card and the dialog, such as the picture: give it the same `name` in both. */
@Directive({ selector: "[liteMorphingDialogPart]", host: { "[attr.name]": "null", "data-slot": "morphing-dialog-part" } })
export class MorphingDialogPart {
  readonly name = input.required<string>();
  constructor() {
    inject(MorphingDialog).add(this.name, hostElement());
  }
}

/** The title in the dialog. It names the dialog, and grows out of the `liteMorphingDialogPart` called "title" in the card. */
@Directive({ selector: "[liteMorphingDialogTitle]", host: { "data-slot": "morphing-dialog-title", "[class]": "classes()" } })
export class MorphingDialogTitle extends DialogName {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("w-fit text-h4", this.userClass()));
  constructor() {
    super();
    inject(MorphingDialog).add(() => "title", hostElement());
  }
}

/** What only the dialog has: it fades in once the dialog is open. */
@Directive({ selector: "[liteMorphingDialogBody]", host: { "data-slot": "morphing-dialog-body", "[class]": "classes()" } })
export class MorphingDialogBody {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "animate-message-in text-small text-fg-muted [animation-delay:120ms] [animation-fill-mode:backwards] motion-reduce:animate-none",
      this.userClass(),
    ),
  );
}

import { Component, Directive, computed, input, forwardRef } from "@angular/core";
import { cancelStrokeIcon } from "@liteds/icons-angular";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { Overlay } from "@/lib/overlay";
import { Dialog, DialogClose, DialogName, DialogPanel, DialogText, DialogTrigger } from "./dialog";
import { iconButtonVariants } from "./icon-button";

@Directive({
  selector: "[liteSheet]",
  providers: [
    { provide: Overlay, useExisting: forwardRef(() => Sheet) },
    { provide: Dialog, useExisting: forwardRef(() => Sheet) },
  ],
})
export class Sheet extends Dialog {}

@Directive({ selector: "[liteSheetTrigger]" })
export class SheetTrigger extends DialogTrigger {}

@Directive({ selector: "[liteSheetClose]" })
export class SheetClose extends DialogClose {}

/** Figma `Web / Sheet`: Right (360 wide, full height) or Bottom (rounded top with a grabber). */
export const sheetVariants = cva("fixed z-50 flex flex-col gap-4 overflow-y-auto bg-bg text-fg shadow-lg outline-none", {
  variants: {
    side: {
      right:
        "inset-y-0 right-0 h-full w-[calc(100%-3rem)] max-w-90 border-l border-line p-6 data-[state=open]:animate-sheet-in-right data-[state=closed]:animate-sheet-out-right",
      bottom:
        "inset-x-0 bottom-0 max-h-[85dvh] rounded-t-xl border-t border-line px-6 pt-3 pb-6 data-[state=open]:animate-sheet-in-bottom data-[state=closed]:animate-sheet-out-bottom",
    },
  },
  defaultVariants: { side: "right" },
});

/** The panel at the edge of the screen: `<div *litePortal liteSheetContent>`. */
@Component({
  selector: "[liteSheetContent]",
  imports: [Icon, SheetClose],
  host: { "data-slot": "sheet-content", "[class]": "classes()" },
  template: `
    @if (side() === "bottom") {
      <div aria-hidden="true" class="mx-auto h-1 w-10 shrink-0 rounded-full bg-line-strong"></div>
    }
    <ng-content />
    @if (closeLabel(); as label) {
      <button liteSheetClose [attr.aria-label]="label" [class]="closeClass()">
        <svg [liteIcon]="cancelIcon"></svg>
      </button>
    }
  `,
})
export class SheetContent extends DialogPanel {
  readonly side = input<"right" | "bottom">("right");
  /** Accessible name of the close (×) button; leave out to hide the button. */
  readonly closeLabel = input<string>();
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(sheetVariants({ side: this.side() }), this.userClass()));
  protected readonly closeClass = computed(() =>
    cn(iconButtonVariants({ variant: "ghost", size: "sm" }), "absolute right-6", this.side() === "bottom" ? "top-7" : "top-6"),
  );
  protected readonly cancelIcon = cancelStrokeIcon;
}

@Directive({ selector: "[liteSheetHeader]", host: { "data-slot": "sheet-header", "[class]": "classes()" } })
export class SheetHeader {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("flex min-h-8 flex-col gap-2 pr-10", this.userClass()));
}

@Directive({
  selector: "[liteSheetTitle]",
  hostDirectives: [{ directive: DialogName, inputs: ["id"] }],
  host: { "data-slot": "sheet-title", "[class]": "classes()" },
})
export class SheetTitle {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("text-h4", this.userClass()));
}

@Directive({
  selector: "[liteSheetDescription]",
  hostDirectives: [{ directive: DialogText, inputs: ["id"] }],
  host: { "[class]": "classes()" },
})
export class SheetDescription {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("text-small text-fg-muted", this.userClass()));
}

/** Actions pinned to the bottom of the sheet. */
@Directive({ selector: "[liteSheetFooter]", host: { "data-slot": "sheet-footer", "[class]": "classes()" } })
export class SheetFooter {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("mt-auto flex justify-end gap-2", this.userClass()));
}

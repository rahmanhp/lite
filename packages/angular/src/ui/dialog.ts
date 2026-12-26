import { Component, Directive, computed, inject, input, signal, forwardRef } from "@angular/core";
import { cancelStrokeIcon } from "@liteds/icons-angular";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { Overlay, Panel, Portal, registerTrigger } from "@/lib/overlay";
import { hostElement, uid } from "@/lib/reactive";
import { iconButtonVariants } from "./icon-button";

/** Figma Material/Scrim: `material-scrim` behind every modal, with no blur (blur is only for sticky bars). */
const overlay = "fixed inset-0 z-50 bg-material-scrim data-[state=open]:animate-fade-in data-[state=closed]:animate-fade-out";

/** A window over the page. It has no element of its own: `<ng-container liteDialog>`, with `[(open)]` if you need it. */
@Directive({ selector: "[liteDialog]", providers: [{ provide: Overlay, useExisting: forwardRef(() => Dialog) }] })
export class Dialog extends Overlay {
  override readonly name: string = "dialog";
  override readonly floating = false;
  override scrim: string | null = overlay;
  readonly titleId = signal<string | null>(null);
  readonly descriptionId = signal<string | null>(null);
}

@Directive({
  selector: "[liteDialogTrigger]",
  host: {
    type: "button",
    "aria-haspopup": "dialog",
    "[attr.aria-expanded]": "root.open()",
    "[attr.aria-controls]": "root.open() ? root.id : null",
    "[attr.data-state]": "root.state()",
    "(click)": "root.toggle()",
  },
})
export class DialogTrigger {
  protected readonly root = inject(Dialog);
  constructor() {
    registerTrigger(this.root, hostElement());
  }
}

@Directive({ selector: "[liteDialogClose]", host: { type: "button", "(click)": "root.setOpen(false)" } })
export class DialogClose {
  protected readonly root = inject(Overlay);
}

/** Shows the content at the end of the page while the dialog is open: `<div *litePortal liteDialogContent>`. */
export { Portal as DialogPortal };

/** The layer behind a dialog. `*litePortal` adds it by itself; use this one in a window of your own. */
@Directive({
  selector: "[liteDialogOverlay]",
  host: { "data-slot": "dialog-overlay", "[attr.data-state]": "root.state()", "[class]": "classes()" },
})
export class DialogOverlay {
  protected readonly root = inject(Dialog);
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(overlay, this.userClass()));
}

/** The behavior of a window, without its looks. */
@Directive({
  selector: "[liteDialogPanel]",
  host: {
    role: "dialog",
    tabindex: "-1",
    "[attr.aria-labelledby]": "root.titleId()",
    "[attr.aria-describedby]": "root.descriptionId()",
  },
})
export class DialogPanel extends Panel {
  protected override readonly root = inject(Dialog);
  protected override isModal = () => true;
}

/** Figma `Web / Dialog`: sm 400, md 480, lg 640 wide; padding 24, gap 16, radius lg, Elevation/lg. */
export const dialogVariants = cva(
  "fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col gap-4 overflow-y-auto rounded-lg border border-line bg-bg p-6 text-fg shadow-lg outline-none data-[state=open]:animate-pop-in data-[state=closed]:animate-pop-out",
  {
    variants: {
      size: {
        sm: "max-w-100",
        md: "max-w-120",
        lg: "max-w-160",
      },
    },
    defaultVariants: { size: "sm" },
  },
);

@Component({
  selector: "[liteDialogContent]",
  imports: [Icon, DialogClose],
  host: { "data-slot": "dialog-content", "[class]": "classes()" },
  template: `
    <ng-content />
    @if (closeLabel(); as label) {
      <button liteDialogClose [attr.aria-label]="label" [class]="closeClass">
        <svg [liteIcon]="cancelIcon"></svg>
      </button>
    }
  `,
})
export class DialogContent extends DialogPanel {
  readonly size = input<VariantProps<typeof dialogVariants>["size"]>();
  /** Accessible name of the close (×) button; leave out to hide the button. */
  readonly closeLabel = input<string>();
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(dialogVariants({ size: this.size() }), this.userClass()));
  protected readonly closeClass = cn(iconButtonVariants({ variant: "ghost", size: "sm" }), "absolute top-6 right-6");
  protected readonly cancelIcon = cancelStrokeIcon;
}

/** Title row; leaves room for the close button. */
@Directive({ selector: "[liteDialogHeader]", host: { "data-slot": "dialog-header", "[class]": "classes()" } })
export class DialogHeader {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("flex min-h-8 flex-col gap-2 pr-10", this.userClass()));
}

/** Names the window for screen readers. */
@Directive({ selector: "[liteDialogName]", host: { "[id]": "id()" } })
export class DialogName {
  private readonly root = inject(Dialog);
  readonly ownId = input<string>(undefined, { alias: "id" });
  private readonly autoId = uid();
  protected readonly id = computed(() => this.ownId() ?? this.autoId);
  ngOnInit() {
    this.root.titleId.set(this.id());
  }
  ngOnDestroy() {
    this.root.titleId.set(null);
  }
}

/** Describes the window for screen readers. */
@Directive({ selector: "[liteDialogText]", host: { "[id]": "id()" } })
export class DialogText {
  private readonly root = inject(Dialog);
  readonly ownId = input<string>(undefined, { alias: "id" });
  private readonly autoId = uid();
  protected readonly id = computed(() => this.ownId() ?? this.autoId);
  ngOnInit() {
    this.root.descriptionId.set(this.id());
  }
  ngOnDestroy() {
    this.root.descriptionId.set(null);
  }
}

@Directive({
  selector: "[liteDialogTitle]",
  hostDirectives: [{ directive: DialogName, inputs: ["id"] }],
  host: { "data-slot": "dialog-title", "[class]": "classes()" },
})
export class DialogTitle {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("text-h4", this.userClass()));
}

@Directive({
  selector: "[liteDialogDescription]",
  hostDirectives: [{ directive: DialogText, inputs: ["id"] }],
  host: { "data-slot": "dialog-description", "[class]": "classes()" },
})
export class DialogDescription {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("text-small text-fg-muted", this.userClass()));
}

/** Actions at the end, stacked on small screens. */
@Directive({ selector: "[liteDialogFooter]", host: { "data-slot": "dialog-footer", "[class]": "classes()" } })
export class DialogFooter {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", this.userClass()));
}

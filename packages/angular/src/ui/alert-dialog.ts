import { Directive, computed, input, forwardRef } from "@angular/core";
import { cn } from "@/lib/cn";
import { Overlay } from "@/lib/overlay";
import { buttonVariants } from "./button";
import { Dialog, DialogClose, DialogName, DialogPanel, DialogText, DialogTrigger, dialogVariants } from "./dialog";

@Directive({
  selector: "[liteAlertDialog]",
  providers: [
    { provide: Overlay, useExisting: forwardRef(() => AlertDialog) },
    { provide: Dialog, useExisting: forwardRef(() => AlertDialog) },
  ],
})
export class AlertDialog extends Dialog {}

@Directive({ selector: "[liteAlertDialogTrigger]" })
export class AlertDialogTrigger extends DialogTrigger {}

/** Figma `Web / Alert Dialog`: a 400px dialog that needs an answer; no close button, Esc cancels. */
@Directive({
  selector: "[liteAlertDialogContent]",
  host: { role: "alertdialog", "data-slot": "alert-dialog-content", "[class]": "classes()" },
})
export class AlertDialogContent extends DialogPanel {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(dialogVariants({ size: "sm" }), "gap-3", this.userClass()));

  /** A press outside is not an answer. */
  protected override outside() {}
  /** The safe answer first. */
  protected override focusFirst() {
    (this.element.querySelector<HTMLElement>("[liteAlertDialogCancel]") ?? this.element).focus({ preventScroll: true });
  }
}

@Directive({
  selector: "[liteAlertDialogTitle]",
  hostDirectives: [{ directive: DialogName, inputs: ["id"] }],
  host: { "[class]": "classes()" },
})
export class AlertDialogTitle {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("text-h4", this.userClass()));
}

@Directive({
  selector: "[liteAlertDialogDescription]",
  hostDirectives: [{ directive: DialogText, inputs: ["id"] }],
  host: { "[class]": "classes()" },
})
export class AlertDialogDescription {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("text-small text-fg-muted", this.userClass()));
}

@Directive({ selector: "[liteAlertDialogFooter]", host: { "[class]": "classes()" } })
export class AlertDialogFooter {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end", this.userClass()));
}

/** The confirming button: Primary, or Danger with `tone="destructive"`. */
@Directive({ selector: "[liteAlertDialogAction]", host: { "[class]": "classes()" } })
export class AlertDialogAction extends DialogClose {
  readonly tone = input<"default" | "destructive">("default");
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(buttonVariants({ variant: this.tone() === "destructive" ? "danger" : "primary", size: "sm" }), this.userClass()),
  );
}

@Directive({ selector: "[liteAlertDialogCancel]", host: { "[class]": "classes()" } })
export class AlertDialogCancel extends DialogClose {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(buttonVariants({ variant: "secondary", size: "sm" }), this.userClass()));
}

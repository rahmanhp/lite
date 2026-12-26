import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  Directive,
  DOCUMENT,
  effect,
  ElementRef,
  forwardRef,
  inject,
  input,
  model,
  numberAttribute,
  signal,
  viewChild,
} from "@angular/core";
import { cancelStrokeIcon, checkCircleStrokeIcon, warningStrokeIcon } from "@liteds/icons-angular";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { Overlay } from "@/lib/overlay";
import { elementOf, hostElement, passClass } from "@/lib/reactive";
import { buttonVariants } from "./button";

/** Figma `Web / Toast`: Default, Success, Danger; `bg` card with `line` border and Elevation/lg. */
export const toastVariants = cva(
  "flex w-full items-start gap-3 rounded-lg border border-line bg-bg px-4 py-3 shadow-lg data-[state=closed]:animate-toast-out data-[state=open]:animate-toast-in data-[swipe=end]:animate-toast-out [&>svg]:size-5 [&>svg]:shrink-0",
  {
    variants: {
      tone: {
        default: "",
        success: "[&>svg]:text-success",
        danger: "[&>svg]:text-danger",
      },
    },
    defaultVariants: { tone: "default" },
  },
);

const ICONS = { default: null, success: checkCircleStrokeIcon, danger: warningStrokeIcon } as const;

/** What the toasts of a page share. It has no element of its own: `<ng-container liteToastProvider>`. */
@Directive({ selector: "[liteToastProvider]" })
export class ToastProvider {
  /** What a toast is, for screen readers. */
  readonly label = input("Notification");
  /** Milliseconds until a toast leaves. `Infinity` keeps it. */
  readonly duration = input(5000, { transform: numberAttribute });
  readonly viewport = signal<HTMLElement | null>(null);
  /** The pointer or the focus is on a toast: none of them leaves now. */
  readonly paused = signal(false);
}

/** Where toasts appear: bottom right (full width on mobile), newest on top. F8 goes there. */
@Component({
  selector: "[liteToastViewport]",
  host: {
    role: "region",
    tabindex: "-1",
    "[attr.aria-label]": "label() ?? 'Notifications (F8)'",
    "[style.pointer-events]": "'none'",
    "(document:keydown.f8)": "list()?.focus()",
    "(pointermove)": "provider.paused.set(true)",
    "(pointerleave)": "provider.paused.set(false)",
    "(focusin)": "provider.paused.set(true)",
    "(focusout)": "provider.paused.set(false)",
    "[class]": "''",
  },
  template: `<ol #list tabindex="-1" data-slot="toast-viewport" [class]="classes()">
    <ng-content />
  </ol>`,
})
export class ToastViewport {
  protected readonly provider = inject(ToastProvider);
  /** The name of the region. */
  readonly label = input<string>();
  private readonly listRef = viewChild<unknown, ElementRef<HTMLElement>>("list", { read: ElementRef });
  protected readonly list = elementOf(this.listRef);
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn("fixed right-0 bottom-0 z-50 m-0 flex w-full list-none flex-col-reverse gap-2 p-4 outline-none sm:max-w-98", this.userClass()),
  );
  constructor() {
    passClass();
    afterNextRender(() => this.provider.viewport.set(this.list()));
  }
}

/** The state of one toast: `<ng-container liteToastRoot [(open)]="open"><li *litePortal liteToast>…</li></ng-container>`. */
@Directive({ selector: "[liteToastRoot]", providers: [{ provide: Overlay, useExisting: forwardRef(() => ToastRoot) }] })
export class ToastRoot extends Overlay {
  readonly provider = inject(ToastProvider);
  /** A toast is there to be seen: it shows unless you say otherwise. */
  override readonly open = model(true);
  override readonly name = "toast";
  override readonly floating = false;
  override readonly container = () => this.provider.viewport();
}

/** Figma `Web / Toast`. It leaves by itself, with a swipe to the right, or with Escape while the focus is on it. */
@Component({
  selector: "[liteToast]",
  imports: [Icon],
  host: {
    "data-slot": "toast",
    tabindex: "0",
    "[attr.data-state]": "root.state()",
    style: "pointer-events: auto; user-select: none; touch-action: pan-y",
    "[style.transform]": "x() ? 'translateX(' + x() + 'px)' : null",
    "(keydown.escape)": "root.setOpen(false)",
    "(pointerdown)": "from = $event.button === 0 ? $event.clientX : null",
    "(pointermove)": "onMove($event)",
    "(pointerup)": "onUp()",
    "(pointercancel)": "onCancel()",
    "[class]": "classes()",
  },
  template: `
    @if (icon(); as icon) {
      <svg [liteIcon]="icon"></svg>
    }
    <ng-content />
  `,
})
export class Toast {
  protected readonly root = inject(ToastRoot);
  readonly tone = input<"success" | "danger" | "default">();
  /** Milliseconds until it leaves, instead of the time of the provider. */
  readonly duration = input(undefined, { transform: (value: unknown) => (value === undefined ? undefined : numberAttribute(value)) });
  protected readonly icon = computed(() => ICONS[this.tone() ?? "default"]);
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(toastVariants({ tone: this.tone() }), this.userClass()));
  protected from: number | null = null;
  protected readonly x = signal(0);
  private readonly element = hostElement();

  constructor() {
    const document = inject(DOCUMENT);
    const destroyRef = inject(DestroyRef);
    let left = 0;
    let started = false;
    effect((onCleanup) => {
      const { provider } = this.root;
      if (!started) left = this.duration() ?? provider.duration();
      started = true;
      if (!this.root.open() || provider.paused() || !Number.isFinite(left)) return;
      const from = Date.now();
      const timer = setTimeout(() => this.root.setOpen(false), left);
      onCleanup(() => {
        clearTimeout(timer);
        left -= Date.now() - from;
      });
    });
    // Screen readers hear it from a line of its own, so the list stays a list.
    afterNextRender(() => {
      const line = document.createElement("div");
      line.setAttribute("role", "status");
      line.setAttribute("aria-live", this.tone() === "danger" ? "assertive" : "polite");
      line.className = "sr-only";
      document.body.append(line);
      const words = [
        this.root.provider.label(),
        ...[...this.element.children].map((child) => (child.matches("button,svg") ? "" : child.textContent)),
      ];
      const write = setTimeout(() => (line.textContent = words.filter(Boolean).join(" ")), 50);
      const away = setTimeout(() => line.remove(), 1500);
      destroyRef.onDestroy(() => {
        clearTimeout(write);
        clearTimeout(away);
        line.remove();
      });
    });
  }
  protected onMove(event: PointerEvent) {
    if (this.from === null) return;
    const moved = Math.max(0, event.clientX - this.from);
    if (!this.x() && moved < 10) return;
    this.element.setPointerCapture(event.pointerId);
    this.x.set(moved);
  }
  protected onUp() {
    this.from = null;
    if (this.x() > 50) this.root.setOpen(false);
    else this.x.set(0);
  }
  protected onCancel() {
    this.from = null;
    this.x.set(0);
  }
}

/** Title and description column. */
@Directive({ selector: "[liteToastBody]", host: { "[class]": "classes()" } })
export class ToastBody {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("flex min-w-0 flex-1 flex-col gap-0.5", this.userClass()));
}

@Directive({ selector: "[liteToastTitle]", host: { "[class]": "classes()" } })
export class ToastTitle {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("text-small font-semibold text-fg", this.userClass()));
}

@Directive({ selector: "[liteToastDescription]", host: { "[class]": "classes()" } })
export class ToastDescription {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("text-small text-fg-muted", this.userClass()));
}

/** A small Secondary button; `altText` says how to do the same without the toast. It closes the toast too. */
@Directive({
  selector: "[liteToastAction]",
  host: { type: "button", "[attr.title]": "altText()", "(click)": "root.setOpen(false)", "[class]": "classes()" },
})
export class ToastAction {
  protected readonly root = inject(ToastRoot);
  readonly altText = input.required<string>();
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(buttonVariants({ variant: "secondary", size: "sm" }), this.userClass()));
}

/** The close (×) button; give it an `aria-label`. */
@Component({
  selector: "[liteToastClose]",
  imports: [Icon],
  host: { type: "button", "(click)": "root.setOpen(false)", "[class]": "classes()" },
  template: `<svg [liteIcon]="cancelIcon"></svg>`,
})
export class ToastClose {
  protected readonly root = inject(ToastRoot);
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-fg-muted hover:bg-muted hover:text-fg [&_svg]:size-4",
      this.userClass(),
    ),
  );
  protected readonly cancelIcon = cancelStrokeIcon;
}

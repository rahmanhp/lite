import {
  afterNextRender,
  booleanAttribute,
  Component,
  computed,
  Directive,
  effect,
  input,
  linkedSignal,
  model,
  output,
  signal,
} from "@angular/core";
import {
  arrowClockwiseStrokeIcon,
  arrowLeftStrokeIcon,
  arrowRightStrokeIcon,
  arrowsSquareOutStrokeIcon,
  desktopStrokeIcon,
  deviceMobileStrokeIcon,
  deviceTabletStrokeIcon,
  lockStrokeIcon,
} from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { hostElement } from "@/lib/reactive";
import { IconButton } from "./icon-button";
import { StatusMark } from "./status-mark";

export type WebPreviewDevice = "desktop" | "tablet" | "mobile";

const LABELS = {
  preview: "Web preview",
  back: "Back",
  forward: "Forward",
  reload: "Reload",
  address: "Address",
  open: "Open in a new tab",
  size: "Screen size",
  desktop: "Desktop",
  tablet: "Tablet",
  mobile: "Phone",
  loading: "Loading the page",
  errorTitle: "The page did not load",
  errorText: "Check that it is running, then reload.",
};

const DEVICES = [
  ["desktop", desktopStrokeIcon],
  ["tablet", deviceTabletStrokeIcon],
  ["mobile", deviceMobileStrokeIcon],
] as const;

const WIDTH: Record<WebPreviewDevice, string> = { desktop: "100%", tablet: "768px", mobile: "375px" };

/**
 * The page itself. Angular refuses to bind the address and the sandbox of a frame, so they are set here: the sandbox
 * first, so that the page can never start without it.
 */
@Directive({ selector: "iframe[liteWebPreviewFrame]" })
class WebPreviewFrame {
  readonly src = input<string>();
  readonly html = input<string>();
  readonly sandbox = input.required<string>();
  /** Not called for the empty page a new frame starts with. */
  readonly ready = output<void>();
  constructor() {
    const frame = hostElement<HTMLIFrameElement>();
    let filled = false;
    frame.addEventListener("load", () => filled && this.ready.emit());
    effect(() => {
      const [src, html, sandbox] = [this.src(), this.html(), this.sandbox()];
      frame.setAttribute("sandbox", sandbox);
      const set = (name: string, value: string | undefined) => {
        if (value === undefined) frame.removeAttribute(name);
        else if (frame.getAttribute(name) !== value) frame.setAttribute(name, value);
      };
      filled = html !== undefined || src !== undefined;
      set("srcdoc", html);
      // An address with a script in it would run it.
      set("src", html !== undefined || /^[\s\0-\x1f]*javascript:/i.test(src ?? "") ? undefined : src);
    });
  }
}

/**
 * A page the assistant built, running in a small browser: an address, reload, and a switch between the widths of a
 * desktop, a tablet and a phone. The page runs in a sandbox. It fills the height of its parent.
 */
@Component({
  selector: "[liteWebPreview]",
  imports: [Icon, IconButton, StatusMark, WebPreviewFrame],
  host: {
    "[attr.src]": "null",
    "[attr.title]": "null",
    "data-slot": "web-preview",
    "[attr.data-device]": "device()",
    "[attr.aria-label]": "ariaLabel() ?? l().preview",
    "[attr.aria-busy]": "loading() || undefined",
    "[class]": "classes()",
  },
  template: `
    <header class="flex items-center gap-1 border-b border-line p-1.5">
      @if (onBack() || onForward()) {
        <button liteIconButton size="sm" [aria-label]="l().back" [attr.disabled]="!onBack() ? '' : null" (click)="onBack()?.()">
          <svg [liteIcon]="arrowLeftStrokeIcon"></svg>
        </button>
        <button liteIconButton size="sm" [aria-label]="l().forward" [attr.disabled]="!onForward() ? '' : null" (click)="onForward()?.()">
          <svg [liteIcon]="arrowRightStrokeIcon"></svg>
        </button>
      }
      <button liteIconButton size="sm" [aria-label]="l().reload" (click)="reloads.set(reloads() + 1)">
        <svg [liteIcon]="arrowClockwiseStrokeIcon" [class]="cn(loading() && 'animate-spin')"></svg>
      </button>
      <form
        (submit)="onFormSubmit($event)"
        class="mx-1 flex h-8 min-w-0 flex-1 items-center gap-1.5 rounded-full bg-muted px-3 has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-ring"
      >
        <svg [liteIcon]="lockStrokeIcon" class="size-3.5 shrink-0 text-fg-muted"></svg>
        <input
          [value]="draft()"
          (input)="draft.set($any($event.target).value)"
          type="text"
          inputmode="url"
          autocapitalize="none"
          [attr.spellcheck]="false"
          [attr.aria-label]="l().address"
          [attr.readonly]="!editable() ? '' : null"
          (keydown)="onInputKeydown($event)"
          class="w-full min-w-0 truncate bg-transparent text-caption text-fg outline-none"
        />
      </form>
      @if (devices()) {
        <span role="group" [attr.aria-label]="l().size" class="hidden items-center sm:flex">
          @for (item of DEVICES; track item[0]) {
            @let name = item[0]; @let Icon = item[1];
            <button
              liteIconButton
              size="sm"
              [aria-label]="l()[name]"
              [aria-pressed]="device() === name"
              (click)="device.set(name)"
              class="text-fg-muted aria-pressed:bg-muted aria-pressed:text-fg"
            >
              <svg [liteIcon]="Icon"></svg>
            </button>
          }
        </span>
      }
      @if (openHref()) {
        <a liteIconButton size="sm" [aria-label]="l().open" [attr.href]="openHref()" target="_blank" rel="noopener">
          <svg [liteIcon]="arrowsSquareOutStrokeIcon"></svg>
        </a>
      }
    </header>
    <div class="relative flex min-h-0 flex-1 justify-center overflow-hidden bg-surface">
      <span aria-hidden="true" [class]="cn('absolute inset-x-0 top-0 z-10 h-0.5 overflow-hidden', !loading() && 'hidden')">
        <span class="block h-full w-2/5 animate-loading-bar bg-primary"></span>
      </span>
      @if (status() === "error") {
        <div role="alert" class="m-auto flex max-w-70 flex-col items-center gap-1 p-6 text-center">
          <span liteStatusMark status="error" class="mb-2 size-8 [&_svg]:size-4"></span>
          <p class="text-small font-medium text-fg">{{ l().errorTitle }}</p>
          <p class="text-small text-fg-muted">{{ l().errorText }}</p>
        </div>
      } @else if (status() === "ready" && mounted()) {
        @for (key of [reloads()]; track "" + key) {
          <iframe
            liteWebPreviewFrame
            [attr.title]="title()"
            [src]="src()"
            [html]="html()"
            [sandbox]="sandbox()"
            (ready)="loaded.set(page())"
            [style]="{ maxWidth: WIDTH[device()] }"
            [class]="
              cn(
                'h-full w-full bg-(--liteds-white) transition-[max-width,opacity] duration-(--duration-spring-gentle) ease-spring-gentle',
                device() !== 'desktop' && 'border-x border-line',
                loaded() !== page() && 'opacity-0'
              )
            "
          ></iframe>
        }
      }
    </div>
    <span role="status" class="sr-only">{{ loading() ? l().loading : "" }}</span>
  `,
})
export class WebPreview {
  /** The page to show. */
  readonly src = input<string>();
  /** Its HTML, instead of `src`. */
  readonly html = input<string>();
  /** What the page is, for screen readers. */
  readonly title = input.required<string>();
  /** People can change the address. */
  readonly editable = input(false, { transform: booleanAttribute });
  /** The text of the address bar. `src` when left out. */
  readonly address = model<string>();
  /** Back and Forward show up when one of them is set; one that is not set is off. */
  readonly onBack = input<(() => void) | undefined>();
  readonly onForward = input<(() => void) | undefined>();
  readonly status = input<"ready" | "loading" | "error">("ready");
  /** Shows the buttons for phone, tablet and desktop, which change `device`. */
  readonly devices = input(false, { transform: booleanAttribute });
  readonly device = model<WebPreviewDevice>("desktop");
  /** Shows Open in a new tab. */
  readonly openHref = input<string>();
  /** What the page may do. Without `allow-same-origin` it cannot reach your site. */
  readonly sandbox = input("allow-scripts allow-forms");
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly reloads = signal(0);
  protected readonly page = computed(() => `${this.reloads()}|${this.src() ?? ""}|${this.html() ?? ""}`);
  protected readonly loaded = signal<string | undefined>(undefined);
  protected readonly shownAddress = computed(() => this.address() ?? this.src() ?? "");
  protected readonly draft = linkedSignal(() => this.shownAddress());
  // Only in the browser: a page sent with the HTML could finish loading before Angular listens.
  protected readonly mounted = signal(false);
  protected readonly loading = computed(() => {
    const status = this.status();
    return status === "loading" || (status === "ready" && this.loaded() !== this.page());
  });
  protected onFormSubmit(event: SubmitEvent) {
    event.preventDefault();
    this.address.set(this.draft().trim());
  }
  protected onInputKeydown(event: KeyboardEvent) {
    if (event.key === "Escape") this.draft.set(this.shownAddress());
  }
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn("flex h-full min-h-0 w-full flex-col overflow-hidden rounded-xl border border-line bg-bg text-left", this.userClass()),
  );
  protected readonly arrowLeftStrokeIcon = arrowLeftStrokeIcon;
  protected readonly arrowRightStrokeIcon = arrowRightStrokeIcon;
  protected readonly arrowClockwiseStrokeIcon = arrowClockwiseStrokeIcon;
  protected readonly cn = cn;
  protected readonly lockStrokeIcon = lockStrokeIcon;
  protected readonly DEVICES = DEVICES;
  protected readonly arrowsSquareOutStrokeIcon = arrowsSquareOutStrokeIcon;
  protected readonly WIDTH = WIDTH;
  constructor() {
    afterNextRender(() => this.mounted.set(true));
  }
}

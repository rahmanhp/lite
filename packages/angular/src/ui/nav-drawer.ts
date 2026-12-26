import { afterRenderEffect, booleanAttribute, Component, Directive, forwardRef, input, model } from "@angular/core";
import { Attrs, InnerAttrs } from "@/lib/attrs";
import { cn } from "@/lib/cn";
import { Overlay, Portal } from "@/lib/overlay";
import { type Content, Render } from "@/lib/render";
import { Dialog, DialogName, DialogOverlay, DialogPanel, DialogTrigger } from "./dialog";

/** Same edge as the `wide` variant in globals.css: above it the docs sidebar sits inline. */
const WIDE = "(width > 64rem)";

/** The drawer draws its own scrim, under the header. */
@Directive({
  selector: "[liteNavDrawerRoot]",
  providers: [
    { provide: Dialog, useExisting: forwardRef(() => NavDrawerRoot) },
    { provide: Overlay, useExisting: forwardRef(() => NavDrawerRoot) },
  ],
})
class NavDrawerRoot extends Dialog {
  override scrim = null;
}

/** The menu button, in the `trigger` of a NavDrawer: it says whether the drawer is open. */
@Directive({ selector: "[liteNavDrawerTrigger]" })
export class NavDrawerTrigger extends DialogTrigger {}

/**
 * Figma `Menu open` frames. Up to 1024px the docs sidebar slides in from the left under the 64px header, over a plain
 * scrim (no blur). Modal: page scroll is locked and focus is trapped. Closes on Escape, a tap outside, a link inside
 * (a new page) or when the window grows past 1024px.
 */
@Component({
  selector: "lite-nav-drawer",
  host: { style: "display: contents" },
  imports: [Attrs, DialogName, DialogOverlay, DialogPanel, NavDrawerRoot, Portal, Render],
  template: `
    <ng-container liteNavDrawerRoot [open]="open()" (openChange)="open.set($event)">
      <ng-container *liteRender="trigger(); let text">{{ text }}</ng-container>

      <div
        *litePortal
        liteDialogOverlay
        data-slot="nav-drawer-overlay"
        class="fixed inset-x-0 top-16 bottom-0 z-40 bg-material-scrim data-[state=open]:animate-fade-in data-[state=closed]:animate-fade-out"
      ></div>
      <div
        *litePortal
        liteDialogPanel
        data-slot="nav-drawer"
        [aria-describedby]="undefined"
        (click)="closeOnLink($event)"
        [class]="
          cn(
            'fixed top-16 bottom-0 left-0 z-40 flex w-80 max-w-[calc(100%-3rem)] flex-col overflow-y-auto overscroll-contain border-r border-line bg-bg text-fg shadow-lg outline-none data-[state=open]:animate-sheet-in-left data-[state=closed]:animate-sheet-out-left',
            userClass()
          )
        "
        [liteAttrs]="this"
      >
        <h2 liteDialogName class="sr-only">{{ title() }}</h2>
        <ng-content />
      </div>
    </ng-container>
  `,
})
export class NavDrawer extends InnerAttrs {
  readonly open = model(false);
  /** Accessible name of the drawer (read by screen readers, not shown). */
  readonly title = input.required<string>();
  /** Rendered next to the content (usually the header's menu button), so it stays outside the drawer. */
  readonly trigger = input<Content>();
  /** Close when the window grows past 1024px, where the sidebar is inline again. On by default. */
  readonly closeWhenWide = input(true, { transform: booleanAttribute });
  protected closeOnLink(event: MouseEvent) {
    if ((event.target as HTMLElement).closest("a[href]")) this.open.set(false);
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly cn = cn;
  constructor() {
    super();
    afterRenderEffect((onCleanup) => {
      if (!this.open() || !this.closeWhenWide()) return;
      const wide = window.matchMedia(WIDE);
      const close = () => wide.matches && this.open.set(false);
      close();
      wide.addEventListener("change", close);
      onCleanup(() => wide.removeEventListener("change", close));
    });
  }
}

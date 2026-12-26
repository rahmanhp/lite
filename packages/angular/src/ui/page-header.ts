import { NgTemplateOutlet } from "@angular/common";
import { Component, computed, Directive, input, type TemplateRef, viewChild } from "@angular/core";
import { arrowLeftStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { type Content, useFilled, Render } from "@/lib/render";

/**
 * The top of a page in an app: where you are, what this page is, and what you can do here. The actions go under the title
 * when there is no room beside it.
 */
@Component({
  selector: "[litePageHeader]",
  imports: [NgTemplateOutlet, Render],
  host: { "[attr.title]": "null", "data-slot": "page-header", "[class]": "classes()" },
  template: `
    <ng-template #children><ng-content /></ng-template>
    <ng-container *liteRender="nav(); let text">{{ text }}</ng-container>
    <div class="flex flex-col gap-4 @min-[40rem]:flex-row @min-[40rem]:items-start @min-[40rem]:justify-between">
      <div class="flex min-w-0 items-start gap-3">
        @if (media()) {
          <div class="shrink-0">
            <ng-container *liteRender="media(); let text">{{ text }}</ng-container>
          </div>
        }
        <div class="flex min-w-0 flex-col gap-1.5">
          <div class="flex min-h-10 flex-wrap items-center gap-x-3 gap-y-1.5">
            @switch (this.as()) {
              @case ("h1") {
                <h1 [class]="heading">
                  <ng-container *liteRender="title(); let text">{{ text }}</ng-container>
                </h1>
              }
              @case ("h2") {
                <h2 [class]="heading">
                  <ng-container *liteRender="title(); let text">{{ text }}</ng-container>
                </h2>
              }
              @case ("h3") {
                <h3 [class]="heading">
                  <ng-container *liteRender="title(); let text">{{ text }}</ng-container>
                </h3>
              }
            }
            <ng-container *liteRender="status(); let text">{{ text }}</ng-container>
          </div>
          @if (description()) {
            <p class="max-w-160 text-small text-fg-muted">
              <ng-container *liteRender="description(); let text">{{ text }}</ng-container>
            </p>
          }
          @if (meta()) {
            <div class="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-caption text-fg-muted [&_svg]:size-3.5">
              <ng-container *liteRender="meta(); let text">{{ text }}</ng-container>
            </div>
          }
        </div>
      </div>
      @if (actions()) {
        <div class="flex shrink-0 flex-wrap items-center gap-2">
          <ng-container *liteRender="actions(); let text">{{ text }}</ng-container>
        </div>
      }
    </div>
    @if (filled(children)) {
      <div class="-mb-px min-w-0 overflow-x-auto">
        <ng-container [ngTemplateOutlet]="children" />
      </div>
    }
  `,
})
export class PageHeader {
  readonly title = input<Content>();
  /** One or two sentences under the title. */
  readonly description = input<Content>();
  /** Above the title: a Breadcrumb or a PageHeaderBack. */
  readonly nav = input<Content>();
  /** Before the title: an Avatar or an icon, 40px. */
  readonly media = input<Content>();
  /** After the title: a Badge with the state of the page. */
  readonly status = input<Content>();
  /** Small facts in a row under the description: an owner, a date. */
  readonly meta = input<Content>();
  /** The buttons of the page, with the primary one last. */
  readonly actions = input<Content>();
  /** The heading level of the title. */
  readonly as = input<"h1" | "h2" | "h3">("h1");
  protected readonly heading = "text-h3 text-balance wrap-anywhere text-fg";
  readonly userClass = input("", { alias: "class" });
  protected readonly filled = useFilled();
  private readonly children = viewChild.required<TemplateRef<unknown>>("children");
  protected readonly classes = computed(() =>
    cn("@container flex w-full flex-col gap-4 border-b border-line text-left", !this.filled(this.children()) && "pb-5", this.userClass()),
  );
}

/** The way back to the page above, for pages without a Breadcrumb. */
@Component({
  selector: "[litePageHeaderBack]",
  imports: [Icon],
  host: { "data-slot": "page-header-back", "[class]": "classes()" },
  template: `
    <svg [liteIcon]="arrowLeftStrokeIcon" class="size-4 transition-transform group-hover:-translate-x-0.5"></svg>
    <ng-content />
  `,
})
export class PageHeaderBack {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "group inline-flex w-fit items-center gap-1.5 rounded-sm text-small font-medium text-fg-muted transition-colors hover:text-fg",
      this.userClass(),
    ),
  );
  protected readonly arrowLeftStrokeIcon = arrowLeftStrokeIcon;
}

/** One fact in `meta`: an icon with a short text. */
@Directive({ selector: "[litePageHeaderMeta]", host: { "data-slot": "page-header-meta", "[class]": "classes()" } })
export class PageHeaderMeta {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("inline-flex items-center gap-1.5", this.userClass()));
}

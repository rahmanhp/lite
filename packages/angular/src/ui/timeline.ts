import { NgTemplateOutlet } from "@angular/common";
import { Component, computed, input } from "@angular/core";
import { Attrs, InnerAttrs } from "@/lib/attrs";
import { cn } from "@/lib/cn";
import { passClass } from "@/lib/reactive";
import { type Content, useFilled, Render } from "@/lib/render";
import { type DataTone, toneSoft } from "./data-utils";

/** What happened, in order, along one line: the steps of an order, the history of a company, a schedule. */
@Component({
  selector: "[liteTimeline]",
  imports: [Attrs],
  template: `
    <ol
      data-slot="timeline"
      [attr.data-layout]="layout()"
      role="list"
      [class]="cn('group/timeline flex w-full flex-col text-left', userClass())"
      [liteAttrs]="this"
    >
      <ng-content />
    </ol>
  `,
})
export class Timeline extends InnerAttrs {
  /** `split` puts the time to the left of the line where there is room. */
  readonly layout = input<"stacked" | "split">("stacked");
  protected readonly filled = useFilled();
  readonly userClass = input("", { alias: "class" });
  protected readonly cn = cn;
  constructor() {
    super();
    passClass("@container w-full");
  }
}

@Component({
  selector: "[liteTimelineItem]",
  imports: [NgTemplateOutlet, Render],
  host: {
    "[attr.title]": "null",
    "data-slot": "timeline-item",
    "[attr.data-state]": "state()",
    "[attr.aria-current]": "state() === 'current' ? 'step' : undefined",
    "[class]": "classes()",
  },
  template: `
    <ng-template #children><ng-content /></ng-template>
    @if (time()) {
      <span aria-hidden="true" class="hidden w-24 shrink-0 pt-1.5 text-right @min-[30rem]:group-data-[layout=split]/timeline:block">
        @if (time()) {
          <time [attr.datetime]="dateTime()" class="text-caption text-fg-muted">{{ time() }}</time>
        }
      </span>
    }
    <span aria-hidden="true" class="flex w-8 shrink-0 flex-col items-center">
      <span class="flex size-8 shrink-0 items-center justify-center">
        @if (icon()) {
          <span
            [class]="
              cn(
                'flex size-8 items-center justify-center rounded-full [&_svg]:size-4',
                state() === 'upcoming' ? 'border border-dashed border-line-strong text-fg-muted' : toneSoft[tone()]
              )
            "
          >
            <ng-container *liteRender="icon(); let text">{{ text }}</ng-container>
          </span>
        } @else {
          <span
            [class]="
              cn(
                'size-2.5 rounded-full',
                state() === 'done' && 'bg-fg-muted',
                state() === 'current' && 'bg-primary ring-4 ring-primary-subtle',
                state() === 'upcoming' && 'border-[1.5px] border-line-strong bg-bg'
              )
            "
          ></span>
        }
      </span>
      <span
        [class]="
          cn(
            'my-1 min-h-2 flex-1 border-l group-last/item:hidden',
            state() === 'done' ? 'border-line-strong' : 'border-dashed border-line-strong'
          )
        "
      ></span>
    </span>
    <div class="flex min-w-0 flex-1 flex-col gap-1 pt-1.5 pb-6 group-last/item:pb-0">
      <div class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
        <span [class]="cn('min-w-0 text-small font-medium', state() === 'upcoming' ? 'text-fg-muted' : 'text-fg')">
          <ng-container *liteRender="title(); let text">{{ text }}</ng-container>
        </span>
        @if (time()) {
          <span class="@min-[30rem]:group-data-[layout=split]/timeline:sr-only">
            @if (time()) {
              <time [attr.datetime]="dateTime()" class="text-caption text-fg-muted">{{ time() }}</time>
            }
          </span>
        }
      </div>
      @if (filled(children)) {
        <div class="text-small text-fg-muted">
          <ng-container [ngTemplateOutlet]="children" />
        </div>
      }
    </div>
  `,
})
export class TimelineItem {
  readonly title = input<Content>();
  /** When it happened, as people read it: "9:41 AM", "12 Dec". */
  readonly time = input<string>();
  /** The same moment for machines, such as "2026-12-12". */
  readonly dateTime = input<string>();
  /** An icon in a 32px circle. Without one, the item gets a dot. */
  readonly icon = input<Content>();
  readonly tone = input<DataTone>("neutral");
  /** `current` is where things are now, `upcoming` has not happened: its line is dashed. */
  readonly state = input<"done" | "current" | "upcoming">("done");
  protected readonly filled = useFilled();
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("group/item flex gap-3", this.userClass()));
  protected readonly cn = cn;
  protected readonly toneSoft = toneSoft;
}

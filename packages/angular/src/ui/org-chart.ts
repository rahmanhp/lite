import { NgTemplateOutlet } from "@angular/common";
import { Component, computed, input, linkedSignal, numberAttribute } from "@angular/core";
import { minusStrokeIcon, plusStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { fill } from "./input-utils";
import { PersonAvatar, type PickablePerson } from "./people-picker";

const LABELS = { chart: "Organization", show: "Show the {count} people under {name}", hide: "Hide the people under {name}" };

export type OrgPerson = PickablePerson & {
  /** The people who report to this one. */
  reports?: OrgPerson[];
};

const total = (person: OrgPerson): number => (person.reports ?? []).reduce((sum, report) => sum + 1 + total(report), 0);

@Component({
  selector: "[liteOrgChartBranch]",
  imports: [Icon, NgTemplateOutlet, PersonAvatar],
  host: { "[class]": "classes()" },
  template: `
    <ng-template #toggle>
      <button
        type="button"
        [attr.aria-expanded]="open()"
        [attr.aria-label]="fill(open() ? l().hide : l().show, { name: person().name, count: total(person()) })"
        (click)="open.set(!open())"
        class="relative z-10 inline-flex h-6 min-w-6 shrink-0 cursor-pointer items-center justify-center gap-0.5 rounded-full border border-line-strong bg-bg px-1 text-caption text-fg-muted tabular-nums transition-colors hover:bg-muted hover:text-fg [&_svg]:size-3"
      >
        @if (open()) {
          <svg [liteIcon]="minusStrokeIcon"></svg>
        } @else {
          <svg [liteIcon]="plusStrokeIcon"></svg>
        }
        @if (!open()) {
          {{ total(person()) }}
        }
      </button>
    </ng-template>
    <ng-template #inside>
      <span litePersonAvatar [person]="person()" class="size-8 text-caption font-semibold"></span>
      <span class="flex min-w-0 flex-col">
        <span class="truncate text-small font-medium text-fg">{{ person().name }}</span>
        @if (person().detail) {
          <span class="truncate text-caption text-fg-muted">{{ person().detail }}</span>
        }
      </span>
    </ng-template>
    <ng-template #card>
      @if (onPersonSelect()) {
        <button type="button" (click)="onPersonSelect()?.(person())" [class]="cardClass()">
          <ng-container [ngTemplateOutlet]="inside" />
        </button>
      } @else {
        <div [class]="cardClass()"><ng-container [ngTemplateOutlet]="inside" /></div>
      }
    </ng-template>
    @if (tree()) {
      <ng-container [ngTemplateOutlet]="card" />
      @if (reports().length > 0) {
        <span class="flex flex-col items-center">
          <span aria-hidden="true" class="h-3 w-px bg-line-strong"></span>
          <ng-container [ngTemplateOutlet]="toggle" />
          <!-- Down to the line of the next row, which starts 20px above it. -->
          @if (open()) {
            <span aria-hidden="true" class="h-3 w-px bg-line-strong"></span>
          }
        </span>
      }
    } @else {
      <div class="flex items-center gap-2">
        <ng-container [ngTemplateOutlet]="card" />
        @if (reports().length > 0) {
          <ng-container [ngTemplateOutlet]="toggle" />
        }
      </div>
    }
    @if (open() && reports().length > 0) {
      <ul role="list" [class]="cn('animate-fade-in', tree() ? 'flex items-start pt-5' : 'ml-5 flex flex-col border-l border-line-strong')">
        @for (report of reports(); track report.id) {
          <li
            liteOrgChartBranch
            [person]="report"
            [level]="level() + 1"
            [layout]="layout()"
            [depth]="depth()"
            [onPersonSelect]="onPersonSelect()"
            [l]="l()"
          ></li>
        }
      </ul>
    }
  `,
})
class Branch {
  readonly person = input.required<OrgPerson>();
  readonly level = input.required<number>();
  readonly layout = input.required<"tree" | "list">();
  readonly depth = input.required<number>();
  readonly onPersonSelect = input<((person: OrgPerson) => void) | undefined>();
  readonly l = input.required<typeof LABELS>();
  protected readonly reports = computed(() => this.person().reports ?? []);
  protected readonly open = linkedSignal(() => this.level() < this.depth());
  protected readonly tree = computed(() => this.layout() === "tree");
  protected readonly cardClass = computed(() =>
    cn(
      "flex items-center gap-2.5 rounded-md border border-line bg-bg p-2.5 text-left",
      this.tree() ? "w-44" : "min-w-0 flex-1",
      this.onPersonSelect() && "cursor-pointer transition-colors hover:bg-muted",
    ),
  );
  protected readonly classes = computed(() =>
    this.tree()
      ? cn(
          "flex flex-col items-center px-2",
          // The line to the person above, and the line that joins the people next to each other.
          this.level() > 1 &&
            "relative before:absolute before:-top-5 before:left-1/2 before:h-5 before:w-px before:bg-line-strong after:absolute after:-top-5 after:h-px after:bg-line-strong not-first:not-last:after:inset-x-0 first:after:right-0 first:after:left-1/2 last:after:right-1/2 last:after:left-0 only:after:hidden",
        )
      : cn(
          "relative pt-2",
          this.level() > 1 && "pl-5 before:absolute before:top-9 before:left-0 before:h-px before:w-5 before:bg-line-strong",
        ),
  );
  protected readonly cn = cn;
  protected readonly fill = fill;
  protected readonly total = total;
  protected readonly minusStrokeIcon = minusStrokeIcon;
  protected readonly plusStrokeIcon = plusStrokeIcon;
}

/** Who works with whom, from the top down. Each team opens and closes. */
@Component({
  selector: "[liteOrgChart]",
  imports: [Branch],
  host: {
    "data-slot": "org-chart",
    role: "region",
    "[attr.aria-label]": "ariaLabel() ?? l().chart",
    "[attr.tabindex]": "tabindex() ?? 0",
    "[class]": "classes()",
  },
  template: `
    <ul role="list" [class]="cn(layout() === 'tree' ? 'mx-auto flex w-max' : 'flex flex-col')">
      <li
        liteOrgChartBranch
        [person]="root()"
        [level]="1"
        [layout]="layout()"
        [depth]="defaultDepth()"
        [onPersonSelect]="onPersonSelect()"
        [l]="l()"
      ></li>
    </ul>
  `,
})
export class OrgChart {
  readonly root = input.required<OrgPerson>();
  /** `list` goes down the page with steps to the right, for narrow places and big teams. */
  readonly layout = input<"tree" | "list">("tree");
  /** Levels that are open at the start. */
  readonly defaultDepth = input(2, { transform: numberAttribute });
  readonly onPersonSelect = input<((person: OrgPerson) => void) | undefined>();
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  readonly tabindex = input<string>(undefined, { alias: "tabindex" });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn("w-full text-left", this.layout() === "tree" && "flex overflow-x-auto overscroll-x-contain p-1", this.userClass()),
  );
  protected readonly cn = cn;
}

import { Component, computed, ElementRef, input, model, signal, viewChild } from "@angular/core";
import { arrowCounterClockwiseStrokeIcon, tagStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { elementOf } from "@/lib/reactive";
import { Badge } from "./badge";
import { Button } from "./button";
import { PersonAvatar, type PickablePerson } from "./people-picker";
import { Switch } from "./switch";

const LABELS = {
  history: "Version history",
  current: "Current",
  named: "Only named versions",
  restore: "Restore this version",
  none: "No named versions yet",
};

export type Version = {
  id: string;
  /** As people read it: "9:41 AM". */
  time: string;
  dateTime?: string;
  /** Versions with the same day sit under one heading. */
  day?: string;
  authors: PickablePerson[];
  /** A name someone gave it, such as "Sent to the client". */
  name?: string;
  /** What changed, in a few words. */
  summary?: string;
};

/** Earlier versions of a document: who changed it and when. Choose one to look at it, then bring it back if it was better. */
@Component({
  selector: "[liteVersionHistory]",
  imports: [Badge, Button, Icon, PersonAvatar, Switch],
  host: { "data-slot": "version-history", "[attr.aria-label]": "ariaLabel() ?? l().history", "[class]": "classes()" },
  template: `
    <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-line px-4 py-3">
      <h3 class="text-small font-semibold text-fg">{{ l().history }}</h3>
      <label class="flex cursor-pointer items-center gap-2 text-caption text-fg-muted"
        >{{ l().named }}<button liteSwitch [(checked)]="named"></button>
      </label>
    </div>
    <div #listRef (keydown)="onKeyDown($event)" class="flex max-h-96 flex-col gap-3 overflow-y-auto p-2">
      @if (shown().length === 0) {
        <p class="py-8 text-center text-small text-fg-muted">{{ l().none }}</p>
      }
      @for (group of groups(); track group.day ?? $index; let g = $index) {
        <div class="flex flex-col gap-1">
          @if (group.day) {
            <h4 class="px-2 pt-1 text-caption font-medium text-fg-muted">{{ group.day }}</h4>
          }
          <ul role="list" class="flex flex-col gap-1">
            @for (version of group.versions; track version.id) {
              <li [class]="cn('rounded-md transition-colors', version.id === chosen() ? 'bg-primary-subtle' : 'hover:bg-muted')">
                <button
                  type="button"
                  data-version=""
                  [attr.aria-current]="version.id === chosen() || undefined"
                  (click)="checked.set(version.id)"
                  class="flex w-full cursor-pointer flex-col gap-1.5 rounded-md p-2.5 text-left"
                >
                  <span class="flex w-full items-center gap-2 text-small font-medium text-fg">
                    @if (version.name) {
                      <svg [liteIcon]="tagStrokeIcon" class="size-4 shrink-0 text-link"></svg>
                    }
                    <span class="min-w-0 truncate">{{ version.name ?? version.time }}</span>
                    @if (version.id === current()) {
                      <span liteBadge [variant]="version.id === chosen() ? 'default' : 'secondary'">{{ l().current }}</span>
                    }
                    @if (version.name) {
                      <time [attr.datetime]="version.dateTime" class="ml-auto shrink-0 text-caption font-regular text-fg-muted">{{
                        version.time
                      }}</time>
                    }
                  </span>
                  @if (version.summary) {
                    <span class="text-caption text-fg-muted">{{ version.summary }}</span>
                  }
                  <span class="flex min-w-0 max-w-full items-center gap-1.5 text-caption text-fg-muted">
                    <span class="flex shrink-0 -space-x-1.5">
                      @for (author of version.authors.slice(0, 3); track author.id) {
                        <span litePersonAvatar [person]="author" class="size-5 ring-2 ring-bg"></span>
                      }
                    </span>
                    <span class="truncate">{{ version.authors.map((author) => author.name).join(', ') }}</span>
                  </span>
                </button>
                @if (version.id === chosen() && onRestore() && version.id !== current()) {
                  <div class="animate-fade-in px-2.5 pb-2.5">
                    <button
                      liteButton
                      size="sm"
                      variant="secondary"
                      [aria-label]="l().restore + ': ' + (version.name ?? version.time)"
                      (click)="onRestore()?.(version)"
                    >
                      <svg [liteIcon]="arrowCounterClockwiseStrokeIcon"></svg>{{ l().restore }}
                    </button>
                  </div>
                }
              </li>
            }
          </ul>
        </div>
      }
    </div>
  `,
})
export class VersionHistory {
  /** Newest first. The first one is the current version. */
  readonly versions = input.required<Version[]>();
  /** The version in view, by id. Show it next to the list. */
  readonly checked = model<string>();
  /** Adds a button to the chosen version, unless it is the current one. */
  readonly onRestore = input<((version: Version) => void) | undefined>();
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly current = computed(() => this.versions()[0]?.id ?? "");
  protected readonly chosen = computed(() => this.checked() ?? this.current());
  protected readonly named = signal(false);
  private readonly listRef = viewChild<unknown, ElementRef<HTMLDivElement>>("listRef", { read: ElementRef });
  protected readonly list = elementOf(this.listRef);
  protected readonly shown = computed(() => this.versions().filter((version) => !this.named() || version.name));
  protected readonly groups = computed(() => {
    const days: { day?: string; versions: Version[] }[] = [];
    for (const version of this.shown()) {
      const last = days[days.length - 1];
      if (last && last.day === version.day) last.versions.push(version);
      else days.push({ day: version.day, versions: [version] });
    }
    return days;
  });
  protected onKeyDown(event: KeyboardEvent) {
    const by = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    const buttons = Array.from(this.list()?.querySelectorAll<HTMLElement>("[data-version]") ?? []);
    const at = buttons.indexOf(event.target as HTMLElement);
    if (!by || at < 0) return;
    event.preventDefault();
    buttons[Math.min(buttons.length - 1, Math.max(0, at + by))].focus();
  }
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn("flex w-full flex-col overflow-hidden rounded-lg border border-line bg-bg text-left", this.userClass()),
  );
  protected readonly cn = cn;
  protected readonly tagStrokeIcon = tagStrokeIcon;
  protected readonly arrowCounterClockwiseStrokeIcon = arrowCounterClockwiseStrokeIcon;
}

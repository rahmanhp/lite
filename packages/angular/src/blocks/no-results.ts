import { Component, signal } from "@angular/core";
import { cancelStrokeIcon, magnifyingStrokeIcon } from "@liteds/icons-angular";
import { Button } from "@/components/ui/button";
import { EmptyState, EmptyStateDescription, EmptyStateIcon, EmptyStateTitle } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Icon } from "@/lib/icon";

/** Example content: replace it with your own. */
const content = {
  search: "Search projects",
  query: "websit redesing",
  filters: ["Status: Done", "Owner: Ana"],
  remove: (filter: string) => `Remove filter ${filter}`,
  title: (query: string) => `No results for “${query}”`,
  text: "Check the spelling, or remove a filter to see more.",
  clear: "Clear filters",
  close: "Did you mean",
  matches: ["Website redesign", "Website copy", "Redesign notes"],
} as const;

/** What a search shows when nothing matches: the words, the filters in the way, and close matches to go on with. */
@Component({
  selector: "app-no-results",
  imports: [Button, EmptyState, EmptyStateDescription, EmptyStateIcon, EmptyStateTitle, Icon, Input],
  host: { class: "contents" },
  template: `
    <div class="flex w-full max-w-140 flex-col gap-4">
      <div class="relative">
        <svg
          [liteIcon]="magnifyingStrokeIcon"
          class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-muted"
        ></svg>
        <input liteInput [(value)]="query" type="search" [aria-label]="content.search" class="pl-9" />
      </div>
      @if (filters().length > 0) {
        <ul class="flex flex-wrap gap-2">
          @for (filter of filters(); track filter) {
            <li>
              <button
                type="button"
                [attr.aria-label]="content.remove(filter)"
                (click)="filters.set(filters().filter((other) => other !== filter))"
                class="flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-line bg-bg px-3 text-caption transition-colors hover:bg-muted"
              >
                {{ filter }}&ngsp;<svg [liteIcon]="cancelStrokeIcon" class="size-3 text-fg-muted"></svg>
              </button>
            </li>
          }
        </ul>
      }
      <div liteEmptyState class="w-full">
        <div liteEmptyStateIcon>
          <svg [liteIcon]="magnifyingStrokeIcon"></svg>
        </div>
        <h3 liteEmptyStateTitle class="wrap-anywhere">{{ content.title(query()) }}</h3>
        <p liteEmptyStateDescription>{{ content.text }}</p>
        @if (filters().length > 0) {
          <button liteButton variant="secondary" (click)="filters.set([])">{{ content.clear }}</button>
        }
      </div>
      <section aria-labelledby="no-results-close" class="flex flex-col gap-1">
        <h3 id="no-results-close" class="px-3 text-caption font-medium text-fg-muted">{{ content.close }}</h3>
        <ul>
          @for (match of content.matches; track match) {
            <li>
              <a href="#" class="block rounded-md px-3 py-2 text-small font-medium text-link transition-colors hover:bg-muted">{{
                match
              }}</a>
            </li>
          }
        </ul>
      </section>
    </div>
  `,
})
export class NoResults {
  protected readonly query = signal<string>(content.query);
  protected readonly filters = signal<string[]>([...content.filters]);
  protected readonly magnifyingStrokeIcon = magnifyingStrokeIcon;
  protected readonly content = content;
  protected readonly cancelStrokeIcon = cancelStrokeIcon;
}

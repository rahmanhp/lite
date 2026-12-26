import { Component, computed, input, signal } from "@angular/core";
import { fileTextStrokeIcon, folderStrokeIcon, personStrokeIcon } from "@liteds/icons-angular";
import { Button } from "@/components/ui/button";
import { FilterChip, FilterChips } from "@/components/ui/filter-chips";
import { SearchInput } from "@/components/ui/search-input";
import { type Content, Render } from "@/lib/render";
import { keys } from "@/lib/reactive";

type Kind = "project" | "file" | "person";

/** Example content: replace it with your own. */
const content = {
  title: "Search",
  field: "Search everything",
  placeholder: "Projects, files and people",
  start: "launch",
  filter: "Kind of result",
  kinds: { project: "Projects", file: "Files", person: "People" } as Record<Kind, string>,
  count: (count: number, query: string) => (count === 1 ? `1 result for “${query}”` : `${count} results for “${query}”`),
  recent: "Searched before",
  before: ["price list", "brand", "Dina"],
  none: (query: string) => `Nothing found for “${query}”`,
  noneText: "Check the spelling, or try one of these.",
  results: [
    { kind: "project", title: "Launch week", path: "Marketing", text: "Everything for the launch on Tuesday 5 January." },
    {
      kind: "file",
      title: "Launch plan",
      path: "Marketing / Launch week",
      text: "One idea for each day: a teaser, the launch and a customer story.",
    },
    { kind: "file", title: "Price list 2027", path: "Finance", text: "The prices that start on the day of the launch." },
    { kind: "file", title: "Brand guide", path: "Design", text: "Colors, type and how to use the logo." },
    { kind: "person", title: "Dina Kusuma", path: "Support", text: "Answers questions about the launch." },
    { kind: "person", title: "Ana Putri", path: "Design", text: "Looks after the brand." },
  ] as { kind: Kind; title: string; path: string; text: string }[],
};

const ICONS: Record<Kind, Content> = {
  project: { icon: folderStrokeIcon },
  file: { icon: fileTextStrokeIcon },
  person: { icon: personStrokeIcon },
};

/** The text with the found words marked. */
@Component({
  selector: "app-search-page-marked",
  imports: [],
  host: { class: "contents" },
  template: `
    @if (!query() || at() < 0) {
      {{ text() }}
    } @else {
      {{ text().slice(0, at()) }}<mark class="rounded-xs bg-primary-subtle text-link">{{ text().slice(at(), at() + query().length) }}</mark>
      <app-search-page-marked [text]="text().slice(at() + query().length)" [query]="query()"></app-search-page-marked>
    }
  `,
})
export class SearchPageMarked {
  readonly text = input.required<string>();
  readonly query = input.required<string>();
  protected readonly at = computed(() => this.text().toLowerCase().indexOf(this.query().toLowerCase()));
}

/** A page for all results: they change while people type, the found word is marked, and chips say how many of each kind. */
@Component({
  selector: "app-search-page",
  imports: [Button, FilterChip, FilterChips, Render, SearchInput, SearchPageMarked],
  host: { class: "contents" },
  template: `
    <div class="flex w-full max-w-180 flex-col gap-4">
      <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
      <div
        liteSearchInput
        [aria-label]="content.field"
        [placeholder]="content.placeholder"
        [value]="query()"
        (valueChange)="onSearchInputUpdateModelValue($event)"
      ></div>
      @if (word() === "") {
        <section aria-labelledby="search-page-recent" class="flex flex-col gap-2">
          <h3 id="search-page-recent" class="text-caption font-medium text-fg-muted">{{ content.recent }}</h3>
          <div class="flex flex-wrap gap-2">
            @for (text of content.before; track text) {
              <button liteButton size="sm" variant="secondary" (click)="query.set(text)">{{ text }}</button>
            }
          </div>
        </section>
      } @else if (found().length === 0) {
        <div class="flex flex-col items-center gap-1 rounded-lg border border-line bg-bg px-6 py-10 text-center">
          <p role="status" class="text-small font-semibold">{{ content.none(word()) }}</p>
          <p class="mb-3 text-small text-fg-muted">{{ content.noneText }}</p>
          <div class="flex flex-wrap gap-2">
            @for (text of content.before; track text) {
              <button liteButton size="sm" variant="secondary" (click)="query.set(text)">{{ text }}</button>
            }
          </div>
        </div>
      } @else {
        <div liteFilterChips [aria-label]="content.filter">
          @for (value of keys(content.kinds); track value) {
            <button
              liteFilterChip
              [count]="found().filter((result) => result.kind === value).length"
              [attr.disabled]="(found().filter((result) => result.kind === value).length === 0) ? '' : null"
              [pressed]="kind() === value"
              (pressedChange)="kind.set($event ? value : null)"
              [icon]="iconContent"
            >
              <ng-template #iconContent>
                <ng-container *liteRender="ICONS[value]; let text">{{ text }}</ng-container> </ng-template
              >{{ content.kinds[value] }}
            </button>
          }
        </div>
        <p role="status" class="text-caption text-fg-muted">{{ content.count(shown().length, word()) }}</p>
        <ul class="divide-y divide-line rounded-lg border border-line bg-bg">
          @for (result of shown(); track result.title) {
            <li>
              <a href="#" class="flex gap-3 p-4 transition-colors hover:bg-surface focus-visible:-outline-offset-2">
                <span aria-hidden="true" class="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted [&_svg]:size-4">
                  <ng-container *liteRender="ICONS[result.kind]; let text">{{ text }}</ng-container>
                </span>
                <span class="flex min-w-0 flex-col">
                  <span class="text-small font-semibold">
                    <app-search-page-marked [text]="result.title" [query]="word()"></app-search-page-marked>
                  </span>
                  <span class="text-caption text-fg-muted">{{ result.path }}</span>
                  <span class="mt-1 text-small text-fg-muted">
                    <app-search-page-marked [text]="result.text" [query]="word()"></app-search-page-marked>
                  </span>
                </span>
              </a>
            </li>
          }
        </ul>
      }
    </div>
  `,
})
export class SearchPage {
  protected readonly query = signal(content.start);
  protected readonly kind = signal<Kind | null>(null);
  protected readonly word = computed(() => this.query().trim());
  protected readonly found = computed(() =>
    content.results.filter((result) => `${result.title} ${result.path} ${result.text}`.toLowerCase().includes(this.word().toLowerCase())),
  );
  protected readonly shown = computed(() => {
    const kind = this.kind();
    return kind ? this.found().filter((result) => result.kind === kind) : this.found();
  });
  protected onSearchInputUpdateModelValue(value: string) {
    this.query.set(value);
    this.kind.set(null);
  }
  protected readonly keys = keys;
  protected readonly content = content;
  protected readonly ICONS = ICONS;
}

import { Component, computed, signal } from "@angular/core";
import { envelopeStrokeIcon, magnifyingStrokeIcon } from "@liteds/icons-angular";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { FilterChip, FilterChipMenu, FilterChips } from "@/components/ui/filter-chips";
import { IconButton } from "@/components/ui/icon-button";
import { SearchInput } from "@/components/ui/search-input";
import { Icon } from "@/lib/icon";

/** Example content: replace it with your own. */
const content = {
  title: "People",
  search: "Search people",
  placeholder: "Name, role or city",
  filter: "Filter people",
  team: "Team",
  city: "City",
  today: "In the office today",
  count: (count: number) => (count === 1 ? "1 person" : `${count} people`),
  office: "In the office",
  mail: (name: string) => `Write to ${name}`,
  none: "No one matches",
  noneText: "Check the spelling, or remove a filter.",
  clear: "Clear all",
  people: [
    { name: "Ana Putri", role: "Product designer", team: "Design", city: "Jakarta", here: true },
    { name: "Bima Surya", role: "Head of finance", team: "Finance", city: "Jakarta", here: false },
    { name: "Citra Lestari", role: "Engineer", team: "Engineering", city: "Bandung", here: true },
    { name: "Dina Kusuma", role: "Support lead", team: "Support", city: "Surabaya", here: true },
    { name: "Eko Wijaya", role: "Engineer", team: "Engineering", city: "Jakarta", here: true },
    { name: "Nadia Rahma", role: "Illustrator", team: "Design", city: "Bandung", here: false },
  ],
};

const options = (key: "team" | "city") =>
  [...new Set(content.people.map((person) => person[key]))].sort().map((value) => ({ value, label: value }));

const initials = (name: string) =>
  name
    .split(" ")
    .map((word) => word[0])
    .join("");

/** Everyone in the company: search by name, role or city, and narrow it down by team or by who is in today. */
@Component({
  selector: "app-people-directory",
  imports: [Avatar, AvatarFallback, Button, FilterChip, FilterChipMenu, FilterChips, Icon, IconButton, SearchInput],
  host: { class: "contents" },
  template: `
    <div class="w-full max-w-240 @container">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
        <div
          liteSearchInput
          [(value)]="query"
          [aria-label]="content.search"
          [placeholder]="content.placeholder"
          class="w-full @min-[30rem]:w-72"
        ></div>
      </div>
      <div liteFilterChips [aria-label]="content.filter" class="mt-4" [onClear]="filtered() ? clear : undefined">
        <button liteFilterChipMenu [(checked)]="team" [label]="content.team" [options]="options('team')"></button>
        <button liteFilterChipMenu [(checked)]="city" [label]="content.city" [options]="options('city')"></button>
        <button liteFilterChip [(pressed)]="today">{{ content.today }}</button>
      </div>
      <p role="status" class="mt-4 text-caption text-fg-muted">{{ content.count(shown().length) }}</p>
      @if (shown().length > 0) {
        <ul class="mt-2 grid gap-3 @min-[34rem]:grid-cols-2 @lg:grid-cols-3">
          @for (person of shown(); track person.name) {
            <li class="flex items-center gap-3 rounded-lg border border-line bg-bg p-4">
              <span class="relative">
                <span liteAvatar>
                  <span liteAvatarFallback>{{ initials(person.name) }}</span>
                </span>
                @if (person.here) {
                  <span class="absolute -right-0.5 -bottom-0.5 size-3 rounded-full border-2 border-bg bg-success">
                    <span class="sr-only">{{ content.office }}</span>
                  </span>
                }
              </span>
              <div class="min-w-0 flex-1">
                <p class="truncate text-small font-semibold">{{ person.name }}</p>
                <p class="truncate text-caption text-fg-muted">{{ person.role }}</p>
                <p class="truncate text-caption text-fg-muted">{{ person.team }} · {{ person.city }}</p>
              </div>
              <button liteIconButton size="sm" [aria-label]="content.mail(person.name)">
                <svg [liteIcon]="envelopeStrokeIcon"></svg>
              </button>
            </li>
          }
        </ul>
      } @else {
        <div class="mt-2 flex flex-col items-center gap-1 rounded-lg border border-line bg-bg px-6 py-10 text-center">
          <svg [liteIcon]="magnifyingStrokeIcon" class="mb-2 size-6 text-fg-muted"></svg>
          <p class="text-small font-semibold">{{ content.none }}</p>
          <p class="text-small text-fg-muted">{{ content.noneText }}</p>
          <button liteButton size="sm" variant="secondary" class="mt-3" (click)="onButtonClick()">{{ content.clear }}</button>
        </div>
      }
    </div>
  `,
})
export class PeopleDirectory {
  protected readonly query = signal("");
  protected readonly team = signal<string[]>([]);
  protected readonly city = signal<string[]>([]);
  protected readonly today = signal(false);
  protected readonly words = computed(() => this.query().trim().toLowerCase());
  protected readonly shown = computed(() =>
    content.people.filter(
      (person) =>
        `${person.name} ${person.role} ${person.city}`.toLowerCase().includes(this.words()) &&
        (this.team().length === 0 || this.team().includes(person.team)) &&
        (this.city().length === 0 || this.city().includes(person.city)) &&
        (!this.today() || person.here),
    ),
  );
  protected readonly filtered = computed(() => this.team().length > 0 || this.city().length > 0 || this.today());
  protected readonly clear = () => {
    this.team.set([]);
    this.city.set([]);
    this.today.set(false);
  };
  protected onButtonClick() {
    this.query.set("");
    this.clear();
  }
  protected readonly content = content;
  protected readonly options = options;
  protected readonly initials = initials;
  protected readonly envelopeStrokeIcon = envelopeStrokeIcon;
  protected readonly magnifyingStrokeIcon = magnifyingStrokeIcon;
}

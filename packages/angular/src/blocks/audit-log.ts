import { Component, computed, signal } from "@angular/core";
import { downloadSimpleStrokeIcon, keyStrokeIcon, signInStrokeIcon, trashStrokeIcon, usersStrokeIcon } from "@liteds/icons-angular";
import { ActivityFeed } from "@/components/ui/activity-feed";
import { Button } from "@/components/ui/button";
import { type DataTone } from "@/components/ui/data-utils";
import { FilterChipMenu, FilterChips } from "@/components/ui/filter-chips";
import { SearchInput } from "@/components/ui/search-input";
import { Icon } from "@/lib/icon";
import { type Content } from "@/lib/render";

const dina = { id: "dina", name: "Dina Kusuma" };

const bima = { id: "bima", name: "Bima Surya" };

const nadia = { id: "nadia", name: "Nadia Lestari" };

/** Example content: replace it with your own. */
const content = {
  title: "Audit log",
  lead: "Who did what in this workspace. Entries stay for one year.",
  download: "Download CSV",
  search: "Search the log",
  filters: "Filter the log",
  kind: "Kind",
  kinds: { access: "Sign-in", people: "People", keys: "API keys", data: "Data" },
  person: "Person",
  found: (count: number) => (count === 1 ? "1 entry" : `${count} entries`),
  from: (place: string, address: string) => `From ${place}, IP address ${address}`,
  entries: [
    {
      id: "1",
      kind: "keys",
      person: dina,
      action: "created the API key “Website”",
      day: "Today",
      time: "10:24",
      address: "203.0.113.24",
      place: "Jakarta",
    },
    {
      id: "2",
      kind: "access",
      person: bima,
      action: "signed in with a passkey",
      day: "Today",
      time: "9:02",
      address: "203.0.113.87",
      place: "Bandung",
    },
    {
      id: "3",
      kind: "people",
      person: dina,
      action: "made Nadia Lestari an admin",
      day: "Yesterday",
      time: "16:40",
      address: "203.0.113.24",
      place: "Jakarta",
    },
    {
      id: "4",
      kind: "data",
      person: nadia,
      action: "deleted the project “Old site”",
      day: "Yesterday",
      time: "14:11",
      address: "198.51.100.7",
      place: "Surabaya",
    },
    {
      id: "5",
      kind: "access",
      person: nadia,
      action: "typed a wrong password three times",
      day: "Yesterday",
      time: "14:02",
      address: "198.51.100.7",
      place: "Surabaya",
    },
    {
      id: "6",
      kind: "people",
      person: bima,
      action: "invited Raka Putra",
      day: "Monday",
      time: "11:30",
      address: "203.0.113.87",
      place: "Bandung",
    },
  ] as { id: string; kind: Kind; person: typeof dina; action: string; day: string; time: string; address: string; place: string }[],
};

type Kind = "access" | "people" | "keys" | "data";

const ICONS: Record<Kind, { icon: Content; tone: DataTone }> = {
  access: { icon: { icon: signInStrokeIcon }, tone: "neutral" },
  people: { icon: { icon: usersStrokeIcon }, tone: "blue" },
  keys: { icon: { icon: keyStrokeIcon }, tone: "amber" },
  data: { icon: { icon: trashStrokeIcon }, tone: "red" },
};

/** What happened in a workspace, by day: search it, filter by kind and person, and see from where it was done. */
@Component({
  selector: "app-audit-log",
  imports: [ActivityFeed, Button, FilterChipMenu, FilterChips, Icon, SearchInput],
  host: { class: "contents" },
  template: `
    <div class="flex w-full max-w-200 flex-col gap-4 @container">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
          <p class="text-small text-fg-muted">{{ content.lead }}</p>
        </div>
        <button liteButton size="sm" variant="secondary"><svg [liteIcon]="downloadSimpleStrokeIcon"></svg>{{ content.download }}</button>
      </div>
      <div liteSearchInput [(value)]="query" [aria-label]="content.search" [placeholder]="content.search"></div>
      <div liteFilterChips [aria-label]="content.filters" [onClear]="filtered() ? run : undefined">
        <button liteFilterChipMenu [(checked)]="kinds" [label]="content.kind" [options]="Object.entries(content.kinds).map(from)"></button>
        <button
          liteFilterChipMenu
          [(checked)]="people"
          [label]="content.person"
          [options]="[dina, bima, nadia].map((one) => ({ value: one.id, label: one.name }))"
        ></button>
        <span role="status" class="ml-auto text-caption text-fg-muted">{{ content.found(entries().length) }}</span>
      </div>
      <div class="rounded-lg border border-line bg-bg p-5">
        <div
          liteActivityFeed
          [items]="entries().map((entry) => ({ ...entry, ...ICONS[entry.kind], detail: content.from(entry.place, entry.address) }))"
        ></div>
      </div>
    </div>
  `,
})
export class AuditLog {
  protected readonly query = signal("");
  protected readonly kinds = signal<string[]>([]);
  protected readonly people = signal<string[]>([]);
  protected readonly entries = computed(() =>
    content.entries.filter(
      (entry) =>
        (this.kinds().length === 0 || this.kinds().includes(entry.kind)) &&
        (this.people().length === 0 || this.people().includes(entry.person.id)) &&
        `${entry.person.name} ${entry.action} ${entry.address} ${entry.place}`.toLowerCase().includes(this.query().trim().toLowerCase()),
    ),
  );
  protected readonly filtered = computed(() => this.kinds().length + this.people().length > 0);
  protected readonly run = () => {
    this.kinds.set([]);
    this.people.set([]);
  };
  protected readonly from = ([value, label]: [string, string]) => ({ value, label });
  protected readonly content = content;
  protected readonly downloadSimpleStrokeIcon = downloadSimpleStrokeIcon;
  protected readonly Object = Object;
  protected readonly dina = dina;
  protected readonly bima = bima;
  protected readonly nadia = nadia;
  protected readonly ICONS = ICONS;
}

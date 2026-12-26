<script lang="ts">
  import { DownloadSimpleStrokeIcon, KeyStrokeIcon, SignInStrokeIcon, TrashStrokeIcon, UsersStrokeIcon } from "@liteds/icons-svelte";
  import { ActivityFeed, type ActivityItem } from "@/components/ui/activity-feed";
  import { Button } from "@/components/ui/button";
  import type { DataTone } from "@/components/ui/data-utils";
  import { FilterChipMenu, FilterChips } from "@/components/ui/filter-chips";
  import { SearchInput } from "@/components/ui/search-input";
  import type { RenderNode } from "@/lib/node";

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

  const ICONS: Record<Kind, { icon: RenderNode; tone: DataTone }> = {
    access: { icon: accessIcon, tone: "neutral" },
    people: { icon: peopleIcon, tone: "blue" },
    keys: { icon: keyIcon, tone: "amber" },
    data: { icon: dataIcon, tone: "red" },
  };

  /** What happened in a workspace, by day: search it, filter by kind and person, and see from where it was done. */

  let query = $state("");
  let kinds = $state.raw<string[]>([]);
  let people = $state.raw<string[]>([]);
  const entries = $derived(
    content.entries.filter(
      (entry) =>
        (kinds.length === 0 || kinds.includes(entry.kind)) &&
        (people.length === 0 || people.includes(entry.person.id)) &&
        `${entry.person.name} ${entry.action} ${entry.address} ${entry.place}`.toLowerCase().includes(query.trim().toLowerCase()),
    ),
  );
  const items: ActivityItem[] = $derived(
    entries.map((entry) => ({ ...entry, ...ICONS[entry.kind], detail: content.from(entry.place, entry.address) })),
  );
  const filtered = $derived(kinds.length + people.length > 0);
</script>

{#snippet accessIcon()}
  <SignInStrokeIcon />
{/snippet}

{#snippet peopleIcon()}
  <UsersStrokeIcon />
{/snippet}

{#snippet keyIcon()}
  <KeyStrokeIcon />
{/snippet}

{#snippet dataIcon()}
  <TrashStrokeIcon />
{/snippet}

<div class="flex w-full max-w-200 flex-col gap-4 @container">
  <div class="flex flex-wrap items-start justify-between gap-3">
    <div>
      <h2 class="text-h4 font-semibold">{content.title}</h2>
      <p class="text-small text-fg-muted">{content.lead}</p>
    </div>
    <Button size="sm" variant="secondary">
      <DownloadSimpleStrokeIcon aria-hidden="true" />
      {content.download}
    </Button>
  </div>
  <SearchInput bind:value={query} aria-label={content.search} placeholder={content.search} />
  <FilterChips
    aria-label={content.filters}
    onClear={filtered
      ? () => {
          kinds = [];
          people = [];
        }
      : undefined}
  >
    <FilterChipMenu
      bind:value={kinds}
      label={content.kind}
      options={Object.entries(content.kinds).map(([value, label]) => ({ value, label }))}
    />
    <FilterChipMenu
      bind:value={people}
      label={content.person}
      options={[dina, bima, nadia].map((one) => ({ value: one.id, label: one.name }))}
    />
    <span role="status" class="ml-auto text-caption text-fg-muted">{content.found(entries.length)}</span>
  </FilterChips>
  <div class="rounded-lg border border-line bg-bg p-5"><ActivityFeed {items} /></div>
</div>

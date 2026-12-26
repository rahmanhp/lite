<script lang="ts">
  import { EnvelopeStrokeIcon, MagnifyingStrokeIcon } from "@liteds/icons-svelte";
  import { Avatar, AvatarFallback } from "@/components/ui/avatar";
  import { Button } from "@/components/ui/button";
  import { FilterChip, FilterChipMenu, FilterChips } from "@/components/ui/filter-chips";
  import { IconButton } from "@/components/ui/icon-button";
  import { SearchInput } from "@/components/ui/search-input";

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

  let query = $state("");
  let team = $state.raw<string[]>([]);
  let city = $state.raw<string[]>([]);
  let today = $state(false);
  const words = $derived(query.trim().toLowerCase());
  const shown = $derived(
    content.people.filter(
      (person) =>
        `${person.name} ${person.role} ${person.city}`.toLowerCase().includes(words) &&
        (team.length === 0 || team.includes(person.team)) &&
        (city.length === 0 || city.includes(person.city)) &&
        (!today || person.here),
    ),
  );
  const filtered = $derived(team.length > 0 || city.length > 0 || today);
  const clear = () => {
    team = [];
    city = [];
    today = false;
  };
</script>

<div class="w-full max-w-240 @container">
  <div class="flex flex-wrap items-center justify-between gap-3">
    <h2 class="text-h4 font-semibold">{content.title}</h2>
    <SearchInput bind:value={query} aria-label={content.search} placeholder={content.placeholder} class="w-full @min-[30rem]:w-72" />
  </div>
  <FilterChips aria-label={content.filter} class="mt-4" onClear={filtered ? clear : undefined}>
    <FilterChipMenu bind:value={team} label={content.team} options={options("team")} />
    <FilterChipMenu bind:value={city} label={content.city} options={options("city")} />
    <FilterChip bind:pressed={today}>
      {content.today}
    </FilterChip>
  </FilterChips>
  <p role="status" class="mt-4 text-caption text-fg-muted">{content.count(shown.length)}</p>
  {#if shown.length > 0}
    <ul class="mt-2 grid gap-3 @min-[34rem]:grid-cols-2 @lg:grid-cols-3">
      {#each shown as person (person.name)}
        <li class="flex items-center gap-3 rounded-lg border border-line bg-bg p-4">
          <span class="relative">
            <Avatar>
              <AvatarFallback>
                {initials(person.name)}
              </AvatarFallback>
            </Avatar>{#if person.here}
              <span class="absolute -right-0.5 -bottom-0.5 size-3 rounded-full border-2 border-bg bg-success">
                <span class="sr-only">{content.office}</span>
              </span>
            {/if}
          </span>
          <div class="min-w-0 flex-1">
            <p class="truncate text-small font-semibold">{person.name}</p>
            <p class="truncate text-caption text-fg-muted">{person.role}</p>
            <p class="truncate text-caption text-fg-muted">{person.team} · {person.city}</p>
          </div>
          <IconButton size="sm" aria-label={content.mail(person.name)}>
            <EnvelopeStrokeIcon />
          </IconButton>
        </li>
      {/each}
    </ul>
  {:else}
    <div class="mt-2 flex flex-col items-center gap-1 rounded-lg border border-line bg-bg px-6 py-10 text-center">
      <MagnifyingStrokeIcon aria-hidden="true" class="mb-2 size-6 text-fg-muted" />
      <p class="text-small font-semibold">{content.none}</p>
      <p class="text-small text-fg-muted">{content.noneText}</p>
      <Button
        size="sm"
        variant="secondary"
        class="mt-3"
        onclick={() => {
          query = "";
          clear();
        }}
      >
        {content.clear}
      </Button>
    </div>
  {/if}
</div>

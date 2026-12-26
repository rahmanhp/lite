<script lang="ts">
  import { CancelStrokeIcon, MagnifyingStrokeIcon } from "@liteds/icons-svelte";
  import { Button } from "@/components/ui/button";
  import { EmptyState, EmptyStateDescription, EmptyStateIcon, EmptyStateTitle } from "@/components/ui/empty-state";
  import { Input } from "@/components/ui/input";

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

  let query = $state<string>(content.query);
  let filters = $state.raw<string[]>([...content.filters]);
</script>

<div class="flex w-full max-w-140 flex-col gap-4">
  <div class="relative">
    <MagnifyingStrokeIcon
      aria-hidden="true"
      class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-muted"
    /><Input
      type="search"
      aria-label={content.search}
      value={query}
      oninput={(event) => (query = event.currentTarget.value)}
      class="pl-9"
    />
  </div>
  {#if filters.length > 0}
    <ul class="flex flex-wrap gap-2">
      {#each filters as filter (filter)}
        <li>
          <button
            type="button"
            aria-label={content.remove(filter)}
            onclick={() => (filters = filters.filter((other) => other !== filter))}
            class="flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-line bg-bg px-3 text-caption transition-colors hover:bg-muted"
          >
            {filter}
            <CancelStrokeIcon aria-hidden="true" class="size-3 text-fg-muted" />
          </button>
        </li>
      {/each}
    </ul>
  {/if}
  <EmptyState class="w-full">
    <EmptyStateIcon>
      <MagnifyingStrokeIcon />
    </EmptyStateIcon>
    <EmptyStateTitle class="wrap-anywhere">
      {content.title(query)}
    </EmptyStateTitle>
    <EmptyStateDescription>
      {content.text}
    </EmptyStateDescription>
    {#if filters.length > 0}
      <Button variant="secondary" onclick={() => (filters = [])}>
        {content.clear}
      </Button>
    {/if}
  </EmptyState>
  <section aria-labelledby="no-results-close" class="flex flex-col gap-1">
    <h3 id="no-results-close" class="px-3 text-caption font-medium text-fg-muted">{content.close}</h3>
    <ul>
      {#each content.matches as match (match)}
        <li>
          <a href="#" class="block rounded-md px-3 py-2 text-small font-medium text-link transition-colors hover:bg-muted">{match}</a>
        </li>
      {/each}
    </ul>
  </section>
</div>

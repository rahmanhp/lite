<script lang="ts">
  import { FileTextStrokeIcon, FolderStrokeIcon, PersonStrokeIcon } from "@liteds/icons-svelte";
  import { Button } from "@/components/ui/button";
  import { FilterChip, FilterChips } from "@/components/ui/filter-chips";
  import { SearchInput } from "@/components/ui/search-input";
  import type { RenderNode } from "@/lib/node";
  import Render from "@/lib/Render.svelte";
  import { content, type Kind } from "./search-page";
  import Marked from "./SearchPageMarked.svelte";

  const ICONS: Record<Kind, RenderNode> = { project, file, person };

  /** A page for all results: they change while people type, the found word is marked, and chips say how many of each kind. */

  let query = $state(content.start);
  let kind = $state<Kind | null>(null);
  const word = $derived(query.trim());
  const found = $derived(
    content.results.filter((result) => `${result.title} ${result.path} ${result.text}`.toLowerCase().includes(word.toLowerCase())),
  );
  const shown = $derived(kind ? found.filter((result) => result.kind === kind) : found);
</script>

{#snippet project()}<FolderStrokeIcon />{/snippet}

{#snippet file()}<FileTextStrokeIcon />{/snippet}

{#snippet person()}<PersonStrokeIcon />{/snippet}

{#snippet before()}
  <div class="flex flex-wrap gap-2">
    {#each content.before as text (text)}
      <Button size="sm" variant="secondary" onclick={() => (query = text)}>
        {text}
      </Button>
    {/each}
  </div>
{/snippet}

<div class="flex w-full max-w-180 flex-col gap-4">
  <h2 class="text-h4 font-semibold">{content.title}</h2>
  <SearchInput
    aria-label={content.field}
    placeholder={content.placeholder}
    value={query}
    onValueChange={(value) => {
      query = value;
      kind = null;
    }}
  />
  {#if word === ""}
    <section aria-labelledby="search-page-recent" class="flex flex-col gap-2">
      <h3 id="search-page-recent" class="text-caption font-medium text-fg-muted">{content.recent}</h3>
      {@render before()}
    </section>
  {:else if found.length === 0}
    <div class="flex flex-col items-center gap-1 rounded-lg border border-line bg-bg px-6 py-10 text-center">
      <p role="status" class="text-small font-semibold">{content.none(word)}</p>
      <p class="mb-3 text-small text-fg-muted">{content.noneText}</p>
      {@render before()}
    </div>
  {:else}
    <FilterChips aria-label={content.filter}>
      {#each Object.keys(content.kinds) as Kind[] as value (value)}
        {@const count = found.filter((result) => result.kind === value).length}
        <FilterChip
          icon={ICONS[value]}
          {count}
          disabled={count === 0}
          pressed={kind === value}
          onPressedChange={(on) => (kind = on ? value : null)}
        >
          {content.kinds[value]}
        </FilterChip>
      {/each}
    </FilterChips>
    <p role="status" class="text-caption text-fg-muted">{content.count(shown.length, word)}</p>
    <ul class="divide-y divide-line rounded-lg border border-line bg-bg">
      {#each shown as result (result.title)}
        <li>
          <a href="#" class="flex gap-3 p-4 transition-colors hover:bg-surface focus-visible:-outline-offset-2">
            <span aria-hidden="true" class="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted [&_svg]:size-4">
              <Render node={ICONS[result.kind]} />
            </span>
            <span class="flex min-w-0 flex-col">
              <span class="text-small font-semibold"><Marked text={result.title} query={word} /></span>
              <span class="text-caption text-fg-muted">{result.path}</span>
              <span class="mt-1 text-small text-fg-muted"><Marked text={result.text} query={word} /></span>
            </span>
          </a>
        </li>
      {/each}
    </ul>
  {/if}
</div>

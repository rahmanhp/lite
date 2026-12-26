<script lang="ts">
  import { MinusStrokeIcon, PlusStrokeIcon } from "@liteds/icons-svelte";
  import { untrack } from "svelte";
  import { cn } from "@/lib/cn";
  import { fill } from "../input-utils";
  import { PersonAvatar } from "../people-picker";
  import Self from "./Branch.svelte";
  import { type BranchProps, total } from "./org-chart";

  let { person, level, layout, depth, onPersonSelect, l }: BranchProps = $props();

  const reports = $derived(person.reports ?? []);
  let open = $state(untrack(() => level < depth));
  const tree = $derived(layout === "tree");
  const Card = $derived(onPersonSelect ? "button" : "div");
</script>

{#snippet card()}
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <svelte:element
    this={Card}
    type={onPersonSelect ? "button" : undefined}
    onclick={onPersonSelect && (() => onPersonSelect(person))}
    class={cn(
      "flex items-center gap-2.5 rounded-md border border-line bg-bg p-2.5 text-left",
      tree ? "w-44" : "min-w-0 flex-1",
      onPersonSelect && "cursor-pointer transition-colors hover:bg-muted",
    )}
  >
    <PersonAvatar {person} class="size-8 text-caption font-semibold" />
    <span class="flex min-w-0 flex-col">
      <span class="truncate text-small font-medium text-fg">{person.name}</span>
      {#if person.detail}
        <span class="truncate text-caption text-fg-muted">{person.detail}</span>
      {/if}
    </span>
  </svelte:element>
{/snippet}

{#snippet toggle()}
  {#if reports.length > 0}
    <button
      type="button"
      aria-expanded={open}
      aria-label={fill(open ? l.hide : l.show, { name: person.name, count: total(person) })}
      onclick={() => (open = !open)}
      class="relative z-10 inline-flex h-6 min-w-6 shrink-0 cursor-pointer items-center justify-center gap-0.5 rounded-full border border-line-strong bg-bg px-1 text-caption text-fg-muted tabular-nums transition-colors hover:bg-muted hover:text-fg [&_svg]:size-3"
    >
      {#if open}
        <MinusStrokeIcon aria-hidden="true" />
      {:else}
        <PlusStrokeIcon aria-hidden="true" />
      {/if}
      {#if !open}
        {total(person)}
      {/if}
    </button>
  {/if}
{/snippet}

{#snippet children()}
  {#if open && reports.length > 0}
    <ul role="list" class={cn("animate-fade-in", tree ? "flex items-start pt-5" : "ml-5 flex flex-col border-l border-line-strong")}>
      {#each reports as report (report.id)}
        <Self person={report} level={level + 1} {layout} {depth} {onPersonSelect} {l} />
      {/each}
    </ul>
  {/if}
{/snippet}

{#if !tree}
  <li
    class={cn("relative pt-2", level > 1 && "pl-5 before:absolute before:top-9 before:left-0 before:h-px before:w-5 before:bg-line-strong")}
  >
    <div class="flex items-center gap-2">
      {@render card()}
      {@render toggle()}
    </div>
    {@render children()}
  </li>
{:else}
  <li
    class={cn(
      "flex flex-col items-center px-2",
      // The line to the person above, and the line that joins the people next to each other.
      level > 1 &&
        "relative before:absolute before:-top-5 before:left-1/2 before:h-5 before:w-px before:bg-line-strong after:absolute after:-top-5 after:h-px after:bg-line-strong not-first:not-last:after:inset-x-0 first:after:right-0 first:after:left-1/2 last:after:right-1/2 last:after:left-0 only:after:hidden",
    )}
  >
    {@render card()}
    {#if toggle}
      <span class="flex flex-col items-center">
        <span aria-hidden="true" class="h-3 w-px bg-line-strong"></span>
        {@render toggle()}
        <!-- Down to the line of the next row, which starts 20px above it. -->
        {#if open}
          <span aria-hidden="true" class="h-3 w-px bg-line-strong"></span>
        {/if}
      </span>
    {/if}
    {@render children()}
  </li>
{/if}

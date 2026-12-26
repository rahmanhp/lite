<script lang="ts">
  import { GaugeStrokeIcon } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../dropdown-menu";
  import { IconButton } from "../icon-button";
  import { fill } from "../input-utils";
  import type { Media } from "./media.svelte";
  import { type MediaLabels, RATES } from "./media-controls";

  /** How fast it plays, in a menu. */
  let { media, labels, class: className }: { media: Media; labels: MediaLabels; class?: string } = $props();
</script>

<DropdownMenu>
  <DropdownMenuTrigger>
    {#snippet child({ props })}
      <IconButton {...props} size="sm" aria-label={fill(labels.speed, { rate: media.rate })} class={cn("w-auto min-w-8 px-1.5", className)}>
        {#if media.rate === 1}
          <GaugeStrokeIcon aria-hidden="true" />
        {:else}
          <span class="text-caption font-semibold tabular-nums">{media.rate}×</span>
        {/if}
      </IconButton>
    {/snippet}
  </DropdownMenuTrigger>
  <DropdownMenuContent preventScroll={false} align="end" side="top" class="min-w-24">
    {#each RATES as rate (rate)}
      <DropdownMenuItem
        role="menuitemradio"
        aria-checked={rate === media.rate}
        onSelect={() => media.setRate(rate)}
        class={cn("tabular-nums", rate === media.rate && "font-semibold text-link")}
      >
        {rate}×
      </DropdownMenuItem>
    {/each}
  </DropdownMenuContent>
</DropdownMenu>

<script lang="ts">
  import { Progress as ProgressPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import { css } from "@/lib/css";
  import Render from "@/lib/Render.svelte";
  import type { ProgressProps } from "./progress";

  /** Figma `Web / Progress`: 6px `muted` track, `primary` bar (`success` at 100%), optional label row. */
  let { class: className, value, label, ...rest }: ProgressProps = $props();

  const labelId = $props.id();
  const done = $derived(value >= 100);
</script>

{#snippet bar()}
  <ProgressPrimitive.Root
    data-slot="progress"
    {value}
    max={100}
    aria-valuetext={`${Math.round(value)}%`}
    aria-labelledby={label ? labelId : undefined}
    class={cn("relative h-1.5 w-full overflow-hidden rounded-full bg-muted", !label && className)}
    {...rest}
  >
    <div
      class={cn("h-full rounded-full transition-[width]", done ? "bg-success" : "bg-primary")}
      style={css({ width: `${Math.min(100, Math.max(0, value))}%` })}
    ></div>
  </ProgressPrimitive.Root>
{/snippet}

{#if !label}
  {@render bar()}
{:else}
  <div class={cn("flex w-full flex-col gap-1.5", className)}>
    <div class="flex items-center justify-between gap-2 text-caption">
      <span id={labelId} class="font-medium text-fg"><Render node={label} /></span>
      <span aria-hidden="true" class="text-fg-muted">{Math.round(value)}%</span>
    </div>
    {@render bar()}
  </div>
{/if}

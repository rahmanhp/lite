<script lang="ts">
  import { ArrowClockwiseStrokeIcon, CheckStrokeIcon, DownloadSimpleStrokeIcon, WarningCircleStrokeIcon } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { Button } from "../button";
  import { IconButton } from "../icon-button";
  import { type ImageGenerationProps, LABELS } from "./image-generation";
  import Picture from "./Picture.svelte";

  /**
   * Images while they are made and after. The room for each one is there from the start, so nothing jumps; a field of
   * dots moves while it waits, then the picture comes up from a blur. One image, or two to four to choose from.
   */
  let {
    ref = $bindable(null),
    images,
    prompt,
    ratio = "1/1",
    onValueChange,
    onDownload,
    onRetry,
    labels,
    class: className,
    value = $bindable(),
    ...rest
  }: WithRef<ImageGenerationProps, "figure"> = $props();

  const setValue = (next: string) => {
    value = next;
    onValueChange?.(next);
  };

  const l = $derived({ ...LABELS, ...labels });
  const done = $derived(images.filter((image) => (image.status ?? "done") === "done").length);
  const busy = $derived(images.some((image) => image.status === "waiting" || image.status === "creating"));
</script>

<figure
  bind:this={ref}
  data-slot="image-generation"
  aria-label={prompt ?? l.images}
  aria-busy={busy || undefined}
  class={cn("flex w-full flex-col gap-3 text-left", className)}
  {...rest}
>
  <ul role="list" class={cn("grid gap-2", images.length > 1 && "grid-cols-2")}>
    {#each images as image (image.id)}
      {@const status = image.status ?? "done"}
      {@const waiting = status === "waiting" || status === "creating"}
      {@const chosen = value === image.id}
      <li
        data-status={status}
        style:aspect-ratio={ratio}
        class={cn(
          "group relative overflow-hidden rounded-lg bg-muted transition-shadow",
          chosen && "ring-2 ring-ring ring-offset-2 ring-offset-bg",
        )}
      >
        {#if waiting}
          <span aria-hidden="true" class="absolute inset-0 animate-dots bg-dots"></span>
        {/if}{#if status !== "error"}
          <Picture {image} {waiting} />
        {/if}{#if waiting}
          <span class="absolute bottom-2 left-2 rounded-full bg-bg px-2 py-0.5 text-caption font-medium text-fg tabular-nums shadow-sm">
            {status === "waiting" ? l.waiting : l.creating(image.progress)}
          </span>
        {/if}{#if status === "error"}
          <span class="absolute inset-0 flex flex-col items-center justify-center gap-3 p-3 text-center">
            <span class="flex flex-col items-center gap-1.5 text-caption text-danger">
              <WarningCircleStrokeIcon aria-hidden="true" class="size-5" />
              {l.error}
            </span>
            {#if onRetry}
              <Button size="sm" variant="secondary" onclick={() => onRetry(image)}>
                <ArrowClockwiseStrokeIcon aria-hidden="true" />
                {l.retry}
              </Button>
            {/if}
          </span>
        {/if}{#if status === "done" && onValueChange}
          <button
            type="button"
            aria-pressed={chosen}
            aria-label={l.select(image.alt)}
            onclick={() => setValue(image.id)}
            class="absolute inset-0 cursor-pointer rounded-lg focus-visible:-outline-offset-2"
          >
            {#if chosen}
              <span
                class="absolute top-2 left-2 flex size-6 animate-spring-in items-center justify-center rounded-full bg-primary text-primary-fg"
              >
                <CheckStrokeIcon aria-hidden="true" class="size-3.5" />
              </span>
            {/if}
          </button>
        {/if}{#if status === "done" && onDownload}
          <IconButton
            size="sm"
            variant="secondary"
            aria-label={l.download(image.alt)}
            onclick={() => onDownload(image)}
            class="absolute top-2 right-2 border-transparent opacity-0 shadow-sm transition-opacity group-hover:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100"
          >
            <DownloadSimpleStrokeIcon />
          </IconButton>
        {/if}
      </li>
    {/each}
  </ul>
  {#if prompt}
    <figcaption class="text-caption text-fg-muted">{prompt}</figcaption>
  {/if}
  <span role="status" class="sr-only">{busy ? l.creating() : done > 0 ? l.ready(done) : ""}</span>
</figure>

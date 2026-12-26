<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { GeneratedImage } from "./image-generation";

  let { image, waiting }: { image: GeneratedImage; waiting: boolean } = $props();

  let loaded = $state<string>();
  const left = $derived(waiting ? 1 - (image.progress ?? 0) / 100 : 0);
</script>

{#if !!image.src}
  <!-- An image from the cache is complete before React listens. -->
  <img
    {@attach (el) => {
      if (el?.complete && el.naturalWidth > 0 && loaded !== image.src) loaded = image.src;
    }}
    src={image.src}
    alt={waiting ? "" : image.alt}
    onload={() => (loaded = image.src)}
    style:filter={`blur(${(left * 1.5).toFixed(2)}rem)`}
    style:transform={`scale(${(1 + left * 0.15).toFixed(3)})`}
    class={cn(
      "absolute inset-0 size-full object-cover transition-[filter,transform,opacity] duration-(--duration-slowest)",
      loaded !== image.src && "opacity-0",
    )}
  />
{/if}

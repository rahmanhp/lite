<script lang="ts">
  import { cn } from "@/lib/cn";
  import Render from "@/lib/Render.svelte";
  import { type Source, TONES } from "./sources";

  let { source, index, class: className }: { source: Source; index: number; class?: string } = $props();
</script>

<span
  aria-hidden="true"
  class={cn(
    "flex shrink-0 items-center justify-center overflow-hidden rounded-full text-caption font-medium [&_img]:size-full [&_svg]:size-3",
    TONES[index % TONES.length],
    className,
  )}
>
  <Render node={source.icon ?? source.title.charAt(0).toUpperCase()} />
</span>

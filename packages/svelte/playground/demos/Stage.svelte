<script lang="ts">
  import type { Snippet } from "svelte";
  import { effectsDemo as c } from "@/content/effects-demo";
  import type { RenderNode } from "@/lib/node";
  import Render from "@/lib/Render.svelte";

  let { background, children }: { background: RenderNode; children?: Snippet } = $props();
</script>

<div class="relative flex h-72 w-full items-center justify-center overflow-hidden rounded-lg border border-line bg-bg p-6">
  <Render node={background} />
  <div class="relative flex max-w-80 flex-col gap-2 text-center">
    <p class="text-h3 text-fg">{c.background.title}</p>
    <p class="text-small text-fg-muted">{c.background.text}</p>
    {@render children?.()}
  </div>
</div>

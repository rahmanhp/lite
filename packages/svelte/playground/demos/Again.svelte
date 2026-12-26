<script lang="ts">
  import type { Snippet } from "svelte";
  import { Button } from "@/components/ui/button";
  import { effectsDemo as c } from "@/content/effects-demo";
  import { cn } from "@/lib/cn";

  /** Plays an effect that runs once again, by making it new. */
  let { class: className, children }: { children: Snippet; class?: string } = $props();

  let round = $state(0);
</script>

<div class={cn("flex w-full flex-col items-center gap-8", className)}>
  {#key round}
    <div class="contents">
      {@render children?.()}
    </div>
  {/key}
  <Button variant="secondary" size="sm" onclick={() => (round = round + 1)}>
    {c.again}
  </Button>
</div>

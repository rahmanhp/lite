<script lang="ts">
  import { BIG } from "./live-effects";
  import Again from "./Again.svelte";
  import { Typewriter } from "@/components/ui/typewriter";
  import { effectsDemo as c } from "@/content/effects-demo";
  import { cn } from "@/lib/cn";

  let { once = false }: { once?: boolean } = $props();
</script>

{#if once}
  <Again>
    <p class="font-mono text-body text-fg"><Typewriter words={[...c.typewriter.once]} loop={false} speed={45} /></p>
  </Again>
{:else}
  <p class={cn(BIG, "text-center text-fg")}>{c.typewriter.before}<br /><Typewriter words={[...c.typewriter.words]} class="text-link" /></p>
{/if}

<script lang="ts">
  import { BIG } from "./live-effects";
  import Again from "./Again.svelte";
  import { TextReveal } from "@/components/ui/text-reveal";
  import { effectsDemo as c } from "@/content/effects-demo";
  import { cn } from "@/lib/cn";

  let { scroll = false }: { scroll?: boolean } = $props();

  let area = $state<HTMLDivElement | null>(null);
</script>

{#if !scroll}
  <Again>
    <TextReveal class={cn(BIG, "max-w-140 text-center")} text={c.reveal.title} />
  </Again>
{:else}
  <div
    bind:this={area}
    role="region"
    aria-label={c.reveal.label}
    tabindex={0}
    class="h-80 w-full max-w-140 overflow-y-auto rounded-lg border border-line bg-bg px-6 text-left focus-visible:-outline-offset-2"
  >
    <p class="flex h-64 items-center justify-center text-small text-fg-muted">
      {c.reveal.hint}
    </p>
    <TextReveal by="scroll" target={area} class="text-h2" text={c.reveal.text} />
    <div class="h-56"></div>
  </div>
{/if}

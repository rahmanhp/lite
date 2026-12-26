<script lang="ts">
  import { Button } from "@/components/ui/button";
  import { TextMorph } from "@/components/ui/text-morph";
  import { effectsDemo as c } from "@/content/effects-demo";

  /** The demos that load a library (Motion, cobe). In a file of their own, so no other page pays for them. */
  let { button = false }: { button?: boolean } = $props();

  let step = $state(0);
  const next = () => (step = (step + 1) % 3);
</script>

{#if button}
  <Button onclick={next} class="min-w-24">
    <TextMorph text={c.morph[step]} />
  </Button>
{:else}
  <div class="flex flex-col items-center gap-6">
    <TextMorph as="p" class="text-display-section-mobile sm:text-display-section-tablet" text={c.morphLines[step]} />
    <Button variant="secondary" size="sm" onclick={next}>
      {c.change}
    </Button>
  </div>
{/if}

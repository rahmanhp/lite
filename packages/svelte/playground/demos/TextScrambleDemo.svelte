<script lang="ts">
  import { Button } from "@/components/ui/button";
  import { TextScramble } from "@/components/ui/text-scramble";
  import { effectsDemo as c } from "@/content/effects-demo";

  let { hover = false }: { hover?: boolean } = $props();

  let step = $state(0);
</script>

{#if hover}
  <TextScramble trigger="hover" class="cursor-default font-mono text-body text-fg" text={c.scrambleHover} />
{:else}
  <div class="flex flex-col items-center gap-6">
    <TextScramble as="p" class="text-center font-mono text-h3 text-fg" text={c.scramble[step]} />
    <Button variant="secondary" size="sm" onclick={() => (step = (step + 1) % c.scramble.length)}>
      {c.change}
    </Button>
  </div>
{/if}

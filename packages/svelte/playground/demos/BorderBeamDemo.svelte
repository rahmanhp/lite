<script lang="ts">
  import { BorderBeam } from "@/components/ui/border-beam";
  import { Button } from "@/components/ui/button";
  import { effectsDemo as c } from "@/content/effects-demo";

  let { double = false }: { double?: boolean } = $props();

  const p = c.borderBeam;
</script>

<div class="relative flex w-full max-w-72 flex-col gap-4 rounded-xl border border-line bg-bg p-6 text-left text-fg">
  <BorderBeam />
  {#if double}
    <BorderBeam offset={3} class="text-info" />
  {/if}
  <p class="text-h5">{p.title}</p>
  <p class="flex items-baseline gap-1.5">
    <span class="text-h1">{p.price}</span>
    <span class="text-small text-fg-muted">{p.unit}</span>
  </p>
  <p class="text-small text-fg-muted">{p.text}</p>
  <Button>
    {p.action}
  </Button>
</div>

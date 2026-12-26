<script lang="ts">
  import Planet from "./Planet.svelte";
  import {
    CodeStrokeIcon,
    CommandStrokeIcon,
    ImageStrokeIcon,
    LightningStrokeIcon,
    StarStrokeIcon,
    SwatchesStrokeIcon,
    TextAaStrokeIcon,
  } from "@liteds/icons-svelte";
  import { OrbitingCircles, OrbitRing } from "@/components/ui/orbiting-circles";
  import { effectsDemo as c } from "@/content/effects-demo";

  const { inner, outer, label } = c.orbit;
</script>

<OrbitingCircles role="group" aria-label={label} class="max-w-80">
  {#snippet center()}
    <span class="flex size-16 items-center justify-center rounded-xl bg-primary text-primary-fg shadow-md">
      <CommandStrokeIcon aria-hidden="true" class="size-8" />
    </span>
  {/snippet}
  <OrbitRing radius={24} duration={16} items={[SwatchesStrokeIcon, TextAaStrokeIcon]}>
    {#snippet children(Icon, i)}<Planet label={inner[i]}><Icon /></Planet>{/snippet}
  </OrbitRing>
  <OrbitRing radius={42} duration={30} reverse items={[CodeStrokeIcon, ImageStrokeIcon, StarStrokeIcon, LightningStrokeIcon]}>
    {#snippet children(Icon, i)}<Planet label={outer[i]}><Icon /></Planet>{/snippet}
  </OrbitRing>
</OrbitingCircles>

<script lang="ts">
  import { OrbitingCircles, OrbitRing } from "@/components/ui/orbiting-circles";
</script>

<OrbitingCircles role="group" aria-label="What is in Lite">
  {#snippet center()}
    <Logo />
  {/snippet}
  <OrbitRing items={inner} radius={24} duration={16}>
    {#snippet children(Icon)}
      <Icon />
    {/snippet}
  </OrbitRing>
  <OrbitRing items={outer} radius={42} duration={30} reverse>
    {#snippet children(Icon)}
      <Icon />
    {/snippet}
  </OrbitRing>
</OrbitingCircles>

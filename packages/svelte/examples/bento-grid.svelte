<script lang="ts">
  import { SunStrokeIcon } from "@liteds/icons-svelte";
  import { BentoCard, BentoGrid } from "@/components/ui/bento-grid";
</script>

<BentoGrid>
  <BentoCard columns={2} title="At home on every screen" description="From a phone to a wide display." href="/screens">
    <img {src} alt="" class="size-full object-cover" />
  </BentoCard>
  <BentoCard title="Light and dark" description="Both come from the same tokens.">
    {#snippet icon()}
      <SunStrokeIcon />
    {/snippet}
  </BentoCard>
</BentoGrid>

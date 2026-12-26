<script lang="ts">
  import { TextShimmer } from "@/components/ui/text-shimmer";
  import { effectsDemo as c } from "@/content/effects-demo";

  let { large = false }: { large?: boolean } = $props();
</script>

{#if large}
  <TextShimmer as="p" duration={3.2} class="text-display-section-mobile sm:text-display-section-tablet">
    {c.shimmer.heading}
  </TextShimmer>
{:else}
  <TextShimmer class="text-body">
    {c.shimmer.short}
  </TextShimmer>
{/if}

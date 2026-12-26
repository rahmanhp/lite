<script lang="ts">
  import { BlurFade } from "@/components/ui/blur-fade";
</script>

{#each features as feature, i (feature.title)}
  <BlurFade delay={i * 80}>
    <FeatureCard {...feature} />
  </BlurFade>
{/each}

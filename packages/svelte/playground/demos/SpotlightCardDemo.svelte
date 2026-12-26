<script lang="ts">
  import { CodeStrokeIcon, LightningStrokeIcon, ShieldCheckStrokeIcon } from "@liteds/icons-svelte";
  import { SpotlightCard } from "@/components/ui/spotlight-card";
  import { effectsDemo as c } from "@/content/effects-demo";

  const icons = [LightningStrokeIcon, ShieldCheckStrokeIcon, CodeStrokeIcon];
</script>

<div class="grid w-full max-w-180 gap-4 sm:grid-cols-3">
  {#each c.spotlight as { title, text }, i (title)}
    {@const Icon = icons[i]}
    <SpotlightCard class="text-left">
      <Icon aria-hidden="true" class="size-6 text-link" />
      <div class="flex flex-col gap-1">
        <p class="text-h6">{title}</p>
        <p class="text-small text-fg-muted">{text}</p>
      </div>
    </SpotlightCard>
  {/each}
</div>

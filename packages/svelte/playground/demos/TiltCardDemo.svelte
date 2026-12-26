<script lang="ts">
  import { picture } from "./live-effects";
  import { TiltCard } from "@/components/ui/tilt-card";
  import { effectsDemo as c } from "@/content/effects-demo";

  let { max }: { max?: number } = $props();
</script>

<TiltCard {max} class="w-64 text-left">
  {@render picture(0, "aspect-[4/3] w-full")}
  <div class="flex flex-col p-4">
    <p class="text-h6">{c.tilt.title}</p>
    <p class="text-small text-fg-muted">{c.tilt.text}</p>
  </div>
</TiltCard>

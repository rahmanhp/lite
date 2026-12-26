<script lang="ts">
  import { BIG } from "./live-effects";
  import { GradientText } from "@/components/ui/gradient-text";
  import { effectsDemo as c } from "@/content/effects-demo";
  import { cn } from "@/lib/cn";
</script>

<p class={cn(BIG, "text-center text-fg")}>
  {c.gradient.before}
  <GradientText>
    {c.gradient.word}
  </GradientText>
</p>

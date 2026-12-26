<script lang="ts">
  import Again from "./Again.svelte";
  import { BlurFade } from "@/components/ui/blur-fade";
  import { effectsDemo as c } from "@/content/effects-demo";
</script>

<Again>
  <div class="grid w-full max-w-160 gap-4 sm:grid-cols-3">
    {#each c.fade.items as { title, text }, i (title)}
      <BlurFade delay={i * 120}>
        <div class="flex h-full flex-col gap-1 rounded-lg border border-line bg-bg p-5 text-left">
          <p class="text-h6 text-fg">{title}</p>
          <p class="text-small text-fg-muted">{text}</p>
        </div>
      </BlurFade>
    {/each}
  </div>
</Again>

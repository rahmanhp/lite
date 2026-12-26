<script lang="ts">
  import { ScrollProgress, ScrollToTop } from "@/components/ui/scroll-progress";
  import { navigationDemo as c } from "@/content/navigation-demo";

  let area = $state<HTMLDivElement | null>(null);
</script>

<div class="relative w-full max-w-120 overflow-hidden rounded-lg border border-line bg-bg text-left">
  <div
    bind:this={area}
    role="region"
    aria-label={c.progress.label}
    tabindex={0}
    class="relative h-72 overflow-y-auto focus-visible:-outline-offset-2"
  >
    <ScrollProgress target={area} />
    <div class="flex flex-col gap-4 p-6">
      <p class="text-h4 text-fg">{c.progress.title}</p>
      {#each c.progress.paragraphs as text (text)}
        <p class="text-body text-fg-muted">{text}</p>
      {/each}
    </div>
  </div>
  <ScrollToTop target={area} class="absolute right-4 bottom-4" />
</div>

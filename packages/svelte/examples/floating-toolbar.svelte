<script lang="ts">
  import { FloatingToolbar, FloatingToolbarButton } from "@/components/ui/floating-toolbar";
</script>

<FloatingToolbar onSelectionChange={(next) => (text = next)}>
  {#snippet toolbar()}
    <FloatingToolbarButton onclick={() => comment(text)}>Comment</FloatingToolbarButton>
  {/snippet}
  <article>…</article>
</FloatingToolbar>

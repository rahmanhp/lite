<script lang="ts">
  import Valley from "./Valley.svelte";
  import { ImageCompare } from "@/components/ui/image-compare";
  import { dataDemo as c } from "@/content/data-demo";

  let { plain = false }: { plain?: boolean } = $props();
</script>

<ImageCompare class="max-w-140" tags={!plain} defaultPosition={plain ? 25 : 50}>
  {#snippet before()}
    <Valley label={c.compare.before} />
  {/snippet}
  {#snippet after()}
    <Valley night label={c.compare.after} />
  {/snippet}
</ImageCompare>

<script lang="ts">
  import { files } from "./live-navigation";
  import { TreeView } from "@/components/ui/tree-view";
  import { navigationDemo as c } from "@/content/navigation-demo";

  let { icons = true }: { icons?: boolean } = $props();
</script>

<div class="w-full max-w-80 rounded-lg border border-line bg-bg p-2">
  {#if icons}
    <TreeView aria-label={c.tree.label} items={files} defaultExpanded={c.tree.defaultExpanded} defaultValue={c.tree.defaultValue} />
  {:else}
    <TreeView aria-label={c.sections.label} items={c.sections.items} defaultExpanded={["start"]} defaultValue="install" />
  {/if}
</div>

<script lang="ts">
  import type { RenderNode } from "./node";

  /** Shows text or a snippet, whichever the part was given. */
  let { node }: { node: RenderNode } = $props();
</script>

{#if typeof node === "function"}{@render node()}{:else if Array.isArray(node)}{@render node[0](
    node[1],
  )}{:else if typeof node !== "boolean"}{node}{/if}

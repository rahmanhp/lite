<script lang="ts">
  import type { Snippet } from "svelte";
  import { CollectContext } from "./select";

  /** Runs through the options once without showing them, to learn what the chosen one looks like. */
  let { children }: { children?: Snippet } = $props();

  CollectContext.set(() => true);
</script>

<div hidden>{@render children?.()}</div>

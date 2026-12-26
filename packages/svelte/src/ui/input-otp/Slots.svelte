<script lang="ts">
  import type { PinInputRootSnippetProps } from "bits-ui";
  import type { Snippet } from "svelte";
  import { SlotsContext } from "./input-otp";

  /** Tells each slot what is in it. */
  let { cells, children }: { cells: PinInputRootSnippetProps["cells"]; children?: Snippet } = $props();

  SlotsContext.set(() => cells);
</script>

{@render children?.()}

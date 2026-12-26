<script lang="ts">
  import { Pane } from "paneforge";
  import type { ResizablePanelProps } from "./resizable";

  let { ref = $bindable(null), ...rest }: ResizablePanelProps = $props();
</script>

<Pane bind:ref data-slot="resizable-panel" {...rest} />

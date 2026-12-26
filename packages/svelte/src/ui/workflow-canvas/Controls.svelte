<script lang="ts">
  import { FrameCornersStrokeIcon, MinusStrokeIcon, PlusStrokeIcon } from "@liteds/icons-svelte";
  import { Panel, useSvelteFlow } from "@xyflow/svelte";
  import { IconButton } from "../icon-button";
  import { calm, FIT, LABELS } from "./workflow-canvas";

  let { labels: l }: { labels: typeof LABELS } = $props();

  const flow = useSvelteFlow();
  const speed = () => ({ duration: calm() ? 0 : 250 });
</script>

<Panel position="bottom-left" class="flex rounded-md border border-line bg-bg shadow-sm">
  <IconButton size="sm" aria-label={l.zoomOut} onclick={() => void flow.zoomOut(speed())}>
    <MinusStrokeIcon />
  </IconButton>
  <IconButton size="sm" aria-label={l.zoomIn} onclick={() => void flow.zoomIn(speed())}>
    <PlusStrokeIcon />
  </IconButton>
  <IconButton size="sm" aria-label={l.fit} onclick={() => void flow.fitView({ ...FIT, ...speed() })}>
    <FrameCornersStrokeIcon />
  </IconButton>
</Panel>

<script lang="ts">
  import { WebPreview, type WebPreviewDevice } from "@/components/ui/web-preview";
  import { agentDemo as c } from "@/content/agent-demo";

  let { error = false }: { error?: boolean } = $props();

  let device = $state<WebPreviewDevice>("desktop");
</script>

<div class="h-90 w-full">
  <WebPreview
    title={c.web.title}
    html={c.web.html}
    address={c.web.address}
    status={error ? "error" : "ready"}
    {device}
    onDeviceChange={(next) => (device = next)}
  />
</div>

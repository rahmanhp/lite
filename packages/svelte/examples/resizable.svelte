<script lang="ts">
  import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
</script>

<ResizablePanelGroup orientation="horizontal">
  <ResizablePanel defaultSize={40} minSize={20}>…</ResizablePanel>
  <ResizableHandle aria-label="Resize files panel" />
  <ResizablePanel defaultSize={60} minSize={20}>…</ResizablePanel>
</ResizablePanelGroup>

<script lang="ts">
  import { WorkflowCanvas } from "@/components/ui/workflow-canvas";
</script>

<div class="h-90">
  <WorkflowCanvas
    bind:value={step}
    steps={[
      { id: "form", title: "New request", status: "done" },
      { id: "sort", title: "Sort it", status: "running" },
    ]}
    links={[{ from: "form", to: "sort" }]}
  />
</div>

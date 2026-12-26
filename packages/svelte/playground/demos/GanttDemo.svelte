<script lang="ts">
  import { Gantt } from "@/components/ui/gantt";
  import { dataDemo as c } from "@/content/data-demo";

  let { readOnly = false }: { readOnly?: boolean } = $props();
</script>

<Gantt
  defaultTasks={c.gantt.tasks.map((task) => ({ ...task, after: "after" in task ? [...task.after] : undefined }))}
  today={c.gantt.today}
  {readOnly}
  defaultZoom={readOnly ? "month" : "week"}
/>

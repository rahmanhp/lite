<script lang="ts">
  import { TaskList } from "@/components/ui/task-list";
</script>

<TaskList
  tasks={[
    { id: "read", title: "Read the color tokens", status: "done" },
    { id: "dark", title: "Add the dark values", status: "running", details: "tokens/color.json" },
    { id: "test", title: "Run the tests" },
  ]}
/>

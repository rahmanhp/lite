<script lang="ts">
  import { Kanban } from "@/components/ui/kanban";
</script>

<Kanban
  bind:cards
  columns={[
    { id: "todo", title: "To do" },
    { id: "doing", title: "In progress", tone: "blue", limit: 2 },
  ]}
/>

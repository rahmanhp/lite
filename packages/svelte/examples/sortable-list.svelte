<script lang="ts">
  import { SortableList } from "@/components/ui/sortable-list";
</script>

<SortableList bind:items={tasks} aria-label="Tasks" />

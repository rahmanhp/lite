<script lang="ts">
  import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
</script>

<ToggleGroup type="single" defaultValue="list" aria-label="View">
  <ToggleGroupItem value="list">List</ToggleGroupItem>
  <ToggleGroupItem value="board">Board</ToggleGroupItem>
</ToggleGroup>

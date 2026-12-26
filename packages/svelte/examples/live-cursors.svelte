<script lang="ts">
  import { LiveCursors } from "@/components/ui/live-cursors";
</script>

<LiveCursors cursors={[{ id: "ayu", name: "Ayu Pratama", x: 32, y: 60, color: "red" }]} onMove={(point) => channel.send(point)}>
  <Board />
</LiveCursors>

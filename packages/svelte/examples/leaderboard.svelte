<script lang="ts">
  import { Leaderboard } from "@/components/ui/leaderboard";
</script>

<Leaderboard
  unit="pts"
  entries={[
    { id: "ayu", name: "Ayu Pratama", score: 1280, change: 2 },
    { id: "dewi", name: "Dewi Anggraini", score: 1045, change: 1, you: true },
  ]}
/>

<script lang="ts">
  import { Button } from "@/components/ui/button";
  import { Leaderboard, type LeaderboardEntry } from "@/components/ui/leaderboard";
  import { dataDemo as c } from "@/content/data-demo";

  let { bars = false }: { bars?: boolean } = $props();

  let entries = $state.raw<LeaderboardEntry[]>([...c.leaderboard.entries]);
</script>

{#if bars}
  <Leaderboard entries={[...c.leaderboard.shops]} bars unit={c.leaderboard.unit} class="max-w-104" />
{:else}
  <div class="flex w-full max-w-104 flex-col items-center gap-4">
    <Leaderboard {entries} unit={c.leaderboard.unit} />
    <Button
      variant="secondary"
      size="sm"
      onclick={() => (entries = entries.map((entry) => (entry.you ? { ...entry, score: entry.score + 150 } : entry)))}
    >
      {c.leaderboard.add}
    </Button>
  </div>
{/if}

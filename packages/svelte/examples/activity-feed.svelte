<script lang="ts">
  import { ActivityFeed } from "@/components/ui/activity-feed";
</script>

{#snippet action()}
  commented on <a href="/plan">Launch plan</a>
{/snippet}

<ActivityFeed items={[{ id: "1", person: ayu, action, time: "9:41 AM", day: "Today" }]} />

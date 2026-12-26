<script lang="ts">
  import { Rating } from "@/components/ui/rating";
</script>

<Rating bind:value={score} aria-label="How was your meal?" />
<Rating readOnly value={4.3} size="sm" />

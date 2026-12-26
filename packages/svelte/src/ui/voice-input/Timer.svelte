<script lang="ts">
  import { onMount } from "svelte";

  let seconds = $state(0);
  onMount(() => {
    const start = Date.now();
    const timer = setInterval(() => (seconds = Math.floor((Date.now() - start) / 1000)), 250);
    return () => clearInterval(timer);
  });
</script>

<span role="timer" class="shrink-0 text-caption text-fg-muted tabular-nums">
  {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
</span>

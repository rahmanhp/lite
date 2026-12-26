<script lang="ts">
  import { AudioPlayer } from "@/components/ui/audio-player";
  import { dataDemo as c } from "@/content/data-demo";

  let { kind = "bar" }: { kind?: "bar" | "wave" | "compact" } = $props();
</script>

{#if kind === "compact"}
  <AudioPlayer
    size="compact"
    src={c.audio.src}
    title={c.audio.message}
    peaks={[...c.audio.peaks].filter((_, i) => i % 2 === 0)}
    class="max-w-80"
  />
{:else}
  <AudioPlayer
    src={c.audio.src}
    title={c.audio.title}
    artist={c.audio.artist}
    peaks={kind === "wave" ? [...c.audio.peaks] : undefined}
    class="max-w-104"
  />
{/if}

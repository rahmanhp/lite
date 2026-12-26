<script lang="ts">
  import { Transcript } from "@/components/ui/transcript";
</script>

<Transcript
  segments={[{ id: "1", speaker: "Maya", start: 0, end: 4, text: "Thanks for joining." }]}
  {time}
  onSeek={(next) => (audio.currentTime = next)}
/>

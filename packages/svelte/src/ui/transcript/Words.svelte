<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { TranscriptSegment } from "./transcript";

  /** The words of the segment that plays: said ones are dark, the rest is muted. */
  let { segment, time }: { segment: TranscriptSegment; time: number } = $props();

  const length = $derived(segment.text.length || 1);
  // Without times per word, each word takes as long as its share of the letters.
  const said = $derived(((time - segment.start) / Math.max(0.1, segment.end - segment.start)) * length);
  const words = $derived.by(() => {
    let at = 0;
    return segment.text.split(/(?<=\s)/).map((word) => {
      const start = at;
      at += word.length;
      return { word, start };
    });
  });
</script>

{#each words as { word, start }}
  <span class={cn("transition-colors duration-(--duration-slow)", start < said ? "text-fg" : "text-fg-muted")}>{word}</span>
{/each}

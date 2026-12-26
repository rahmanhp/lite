<script lang="ts">
  import { cn } from "@/lib/cn";
  import { type Line, MARK } from "./diff-viewer";

  let { line }: { line: Line } = $props();

  const [from, to] = $derived(line.mark ?? [0, 0]);
</script>

{#if !line.mark || line.mark[0] === line.mark[1]}
  {line.text || " "}
{:else}
  <!-- prettier-ignore -->
  {line.text.slice(0, from)}<span class={cn("rounded-sm", MARK[line.kind])}>{line.text.slice(from, to)}</span>{line.text.slice(to)}
{/if}

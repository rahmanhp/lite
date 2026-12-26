<script lang="ts">
  import { untrack } from "svelte";
  import { type Theme, ThemeToggle } from "@/components/ui/theme-toggle";

  /** Shows one theme without touching the site. */
  let { value }: { value: Theme } = $props();

  let theme = $state(untrack(() => value));
</script>

<ThemeToggle bind:value={theme} variant="segmented" />

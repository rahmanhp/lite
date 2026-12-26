<script lang="ts">
  import { ThemeToggle, useTheme } from "@/components/ui/theme-toggle";

  /** The real theme of this site, kept under the same key as the button in the header. */
  let { variant = "button", showLabels }: { variant?: "button" | "segmented"; showLabels?: boolean } = $props();

  const site = useTheme("liteds:theme");
</script>

<ThemeToggle {variant} {showLabels} bind:value={site.theme} />

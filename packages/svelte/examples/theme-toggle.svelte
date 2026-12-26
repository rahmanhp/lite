<script lang="ts">
  import { ThemeToggle, useTheme } from "@/components/ui/theme-toggle";

  const theme = useTheme();
</script>

<ThemeToggle bind:value={theme.theme} />

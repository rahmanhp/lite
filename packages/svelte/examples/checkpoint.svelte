<script lang="ts">
  import { Checkpoint } from "@/components/ui/checkpoint";
</script>

<Checkpoint
  title="Before the dark theme"
  details="9:41"
  warning="3 later messages and 4 changed files go away."
  {restored}
  onRestore={restore}
/>

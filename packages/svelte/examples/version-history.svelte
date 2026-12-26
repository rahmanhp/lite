<script lang="ts">
  import { VersionHistory } from "@/components/ui/version-history";
</script>

<VersionHistory bind:value={chosen} {versions} onRestore={(version) => restore(version.id)} />

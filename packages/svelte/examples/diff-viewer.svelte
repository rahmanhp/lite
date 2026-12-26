<script lang="ts">
  import { DiffViewer } from "@/components/ui/diff-viewer";
</script>

<DiffViewer name="src/theme.ts" {before} {after} {status} onAccept={accept} onReject={reject} />

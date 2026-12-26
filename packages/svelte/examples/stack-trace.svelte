<script lang="ts">
  import { StackTrace } from "@/components/ui/stack-trace";
</script>

<StackTrace stack={error.stack} excerpt={{ start: 7, line: 9, code }} onOpen={(frame) => openInEditor(frame.file, frame.line)} />

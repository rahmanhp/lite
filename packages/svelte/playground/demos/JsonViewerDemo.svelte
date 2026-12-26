<script lang="ts">
  import { JsonViewer } from "@/components/ui/json-viewer";
  import { dataDemo as c } from "@/content/data-demo";
</script>

<JsonViewer value={c.json.value} title={c.json.title} defaultDepth={2} class="max-w-140" />

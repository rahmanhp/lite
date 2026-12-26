<script lang="ts">
  import { KeyValueList } from "@/components/ui/key-value-list";
  import { dataDemo as c } from "@/content/data-demo";

  let { layout = "rows" }: { layout?: "rows" | "stacked" | "grid" } = $props();
</script>

<div class={layout === "grid" ? "w-full max-w-160" : "w-full max-w-104"}>
  <KeyValueList {layout} items={[...(layout === "rows" ? c.facts.order : c.facts.server.slice(0, layout === "stacked" ? 3 : 6))]} />
</div>

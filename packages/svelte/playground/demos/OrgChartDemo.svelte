<script lang="ts">
  import { OrgChart } from "@/components/ui/org-chart";
  import { dataDemo as c } from "@/content/data-demo";

  let { layout = "tree" }: { layout?: "tree" | "list" } = $props();
</script>

<OrgChart root={c.org.team} {layout} defaultDepth={layout === "tree" ? 2 : 3} class={layout === "list" ? "max-w-104" : undefined} />

<script lang="ts">
  import { untrack } from "svelte";
  import { DiffViewer } from "@/components/ui/diff-viewer";
  import { agentDemo as c } from "@/content/agent-demo";

  let { split = false }: { split?: boolean } = $props();

  let view = $state<"unified" | "split">(untrack(() => (split ? "split" : "unified")));
  let status = $state<"waiting" | "accepted" | "rejected">("waiting");
</script>

<DiffViewer
  name={c.diff.name}
  before={c.diff.before}
  after={c.diff.after}
  context={1}
  {view}
  onViewChange={(next) => (view = next)}
  status={split ? undefined : status}
  onAccept={() => (status = "accepted")}
  onReject={() => (status = "rejected")}
/>

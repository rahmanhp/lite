<script lang="ts">
  import { SubagentTree } from "@/components/ui/subagent-tree";
  import { agentDemo as c } from "@/content/agent-demo";

  let open = $state("research");
</script>

<SubagentTree class="max-w-120" agents={c.tree} value={open} onValueChange={(next) => (open = next)} />

<script lang="ts">
  import { SubagentTree } from "@/components/ui/subagent-tree";
</script>

<SubagentTree
  agents={[
    {
      id: "lead",
      name: "Lead",
      status: "running",
      children: [{ id: "research", name: "Researcher", status: "done", time: "1m 12s" }],
    },
  ]}
  value={open}
  onValueChange={(next) => (open = next)}
/>

<script lang="ts">
  import { Checkpoint } from "@/components/ui/checkpoint";
  import { agentDemo as c } from "@/content/agent-demo";

  let restored = $state(false);
</script>

<Checkpoint
  title={c.checkpoint.title}
  details={c.checkpoint.details}
  warning={c.checkpoint.warning}
  {restored}
  onRestore={() => (restored = true)}
  class="max-w-140"
/>

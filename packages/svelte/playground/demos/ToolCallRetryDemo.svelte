<script lang="ts">
  import { ToolCall } from "@/components/ui/tool-call";
  import { chatDemo as c } from "@/content/chat-demo";

  /** A tool that failed: Try again runs it, and then it works. */

  let status = $state<"error" | "running" | "done">("error");
  $effect(() => {
    if (status !== "running") return;
    const timer = setTimeout(() => (status = "done"), 1500);
    return () => clearTimeout(timer);
  });
</script>

<ToolCall name={c.tool.name} {status} details={c.tool[status]} onRetry={() => (status = "running")} />

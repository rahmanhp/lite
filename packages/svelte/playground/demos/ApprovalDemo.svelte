<script lang="ts">
  import { Approval } from "@/components/ui/approval";
  import { chatDemo as c } from "@/content/chat-demo";

  let answer = $state<"once" | "always" | "denied" | null>(null);
</script>

<Approval
  title={c.approval.title}
  details={c.approval.details}
  status={answer === null ? "waiting" : answer === "denied" ? "denied" : "approved"}
  result={answer ? c.approval[answer] : undefined}
  onAllow={(next) => (answer = next)}
  onDeny={() => (answer = "denied")}
/>

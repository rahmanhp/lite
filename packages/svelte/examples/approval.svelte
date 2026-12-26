<script lang="ts">
  import { Approval } from "@/components/ui/approval";
</script>

<Approval
  title="Send this email?"
  details="To the launch team, 6 people. You cannot take it back."
  {status}
  onAllow={(scope) => allow(scope)}
  onDeny={deny}
/>

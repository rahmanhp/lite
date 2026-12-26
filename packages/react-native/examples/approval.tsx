import { Approval } from "@/components/ui/approval";

<Approval
  title="Send this email?"
  details="To the launch team, 6 people. You cannot take it back."
  status={status}
  onAllow={(scope) => allow(scope)}
  onDeny={deny}
/>

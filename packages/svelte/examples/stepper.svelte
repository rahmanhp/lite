<script lang="ts">
  import { Step, Stepper } from "@/components/ui/stepper";
</script>

<Stepper aria-label="Checkout steps">
  <Step index={1} status="done" statusLabel="completed">Account</Step>
  <Step index={2} status="current">Shipping</Step>
  <Step index={3} status="upcoming">Payment</Step>
</Stepper>

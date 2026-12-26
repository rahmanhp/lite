<script lang="ts">
  import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
</script>

<InputOTP maxlength={6} aria-label="Verification code">
  <InputOTPGroup>
    <InputOTPSlot index={0} />
    <!-- … slots 1 to 5 -->
  </InputOTPGroup>
</InputOTP>

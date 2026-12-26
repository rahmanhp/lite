<script lang="ts">
  import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "@/components/ui/input-otp";
  import { s } from "./inputs";

  let { id, value, invalid }: { id: string; value: string; invalid?: boolean } = $props();
</script>

<InputOTP {id} maxlength={6} defaultValue={value} aria-label={s.inputOtp.label} aria-invalid={invalid || undefined}>
  <InputOTPGroup>
    {#each [0, 1, 2] as i (i)}
      <InputOTPSlot index={i} />
    {/each}
  </InputOTPGroup>
  <InputOTPSeparator />
  <InputOTPGroup>
    {#each [3, 4, 5] as i (i)}
      <InputOTPSlot index={i} />
    {/each}
  </InputOTPGroup>
</InputOTP>

<script lang="ts">
  import { PinInput } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { InputOTPProps } from "./input-otp";
  import Slots from "./Slots.svelte";

  /** Figma `Web / Input OTP`: one field split into 40×44 slots (H5 digits); Empty, Filled, Error (`aria-invalid`). */
  let {
    ref = $bindable(null),
    defaultValue = "",
    value = $bindable(defaultValue),
    class: className,
    children: content,
    ...rest
  }: InputOTPProps = $props();
</script>

<PinInput.Root
  bind:ref
  bind:value
  data-slot="input-otp"
  class={cn("group/otp flex items-center gap-2 has-[:disabled]:opacity-50", className)}
  {...rest}
>
  {#snippet children({ cells })}
    <Slots {cells}>{@render content?.()}</Slots>
  {/snippet}
</PinInput.Root>

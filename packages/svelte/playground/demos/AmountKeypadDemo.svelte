<script lang="ts">
  import { fill } from "@/components/ui/input-utils";
  import { Keypad } from "@/components/ui/keypad";
  import { inputsDemo as c } from "@/content/inputs-demo";

  /** An amount typed with the keys, with its own display above them. */

  let value = $state("");
</script>

<div class="flex flex-col items-center gap-4">
  <output class="text-h2 text-fg tabular-nums">{fill(c.keypad.amount, { amount: value || "0" })}</output>
  <Keypad aria-label={c.keypad.amountLabel} decimal {value} onValueChange={(next) => next.length <= 8 && (value = next)} />
</div>

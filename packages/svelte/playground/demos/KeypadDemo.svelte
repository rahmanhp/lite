<script lang="ts">
  import { Keypad } from "@/components/ui/keypad";
  import { inputsDemo as c } from "@/content/inputs-demo";

  /** A PIN that is checked after the last digit: a wrong one shakes and is emptied. */

  let value = $state("");
  let now = $state<"idle" | "wrong" | "right">("idle");
</script>

<div class="flex flex-col items-center gap-4">
  <p role="status" class="text-small text-fg-muted">
    {now === "wrong" ? c.keypad.wrong : now === "right" ? c.keypad.right : c.keypad.help}
  </p>
  <Keypad
    aria-label={c.keypad.label}
    length={4}
    {value}
    invalid={now === "wrong"}
    onValueChange={(next) => {
      value = next;
      now = "idle";
    }}
    onComplete={(pin) => {
      if (pin === c.keypad.pin) return (now = "right");
      now = "wrong";
      setTimeout(() => {
        value = "";
        now = "idle";
      }, 1200);
    }}
  />
</div>

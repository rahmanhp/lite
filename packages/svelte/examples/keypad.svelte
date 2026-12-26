<script lang="ts">
  import { Keypad } from "@/components/ui/keypad";
</script>

<Keypad bind:value={pin} aria-label="PIN" length={4} onComplete={check} invalid={wrong} />

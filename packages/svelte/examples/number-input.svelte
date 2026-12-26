<script lang="ts">
  import { NumberInput } from "@/components/ui/number-input";
</script>

<NumberInput bind:value={guests} aria-label="Guests" min={1} max={12} />

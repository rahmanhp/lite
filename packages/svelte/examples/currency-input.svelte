<script lang="ts">
  import { CurrencyInput } from "@/components/ui/currency-input";
</script>

<CurrencyInput bind:value={price} aria-label="Price" currency="IDR" locale="id-ID" decimals={0} />

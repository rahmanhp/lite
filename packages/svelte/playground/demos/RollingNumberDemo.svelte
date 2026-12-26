<script lang="ts">
  import { Button } from "@/components/ui/button";
  import { RollingNumber } from "@/components/ui/rolling-number";
  import { dataDemo as c } from "@/content/data-demo";
  import { NUMBERS } from "./view";

  let at = $state(0);
  const now = $derived(NUMBERS[at % NUMBERS.length]);
  const stats = $derived([
    { label: c.rolling.visitors, value: now.visitors },
    { label: c.rolling.revenue, value: now.revenue, format: { style: "currency", currency: "USD", maximumFractionDigits: 0 } as const },
    { label: c.rolling.rate, value: now.rate, format: { style: "percent", minimumFractionDigits: 1 } as const },
  ]);
</script>

<div class="flex flex-col items-center gap-6">
  <dl class="flex flex-wrap justify-center gap-x-12 gap-y-6 text-left">
    {#each stats as stat (stat.label)}
      <div class="flex flex-col-reverse gap-1">
        <dt class="text-small text-fg-muted">{stat.label}</dt>
        <dd class="text-h2 text-fg"><RollingNumber value={stat.value} format={stat.format} /></dd>
      </div>
    {/each}
  </dl>
  <Button variant="secondary" size="sm" onclick={() => (at = at + 1)}>
    {c.rolling.change}
  </Button>
</div>

<script lang="ts">
  import { AnimatedList } from "@/components/ui/animated-list";
</script>

<AnimatedList aria-label="New orders" interval={900} items={orders} getKey={(order) => order.id}>
  {#snippet children(order)}
    <OrderRow {...order} />
  {/snippet}
</AnimatedList>

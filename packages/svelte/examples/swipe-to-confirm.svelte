<script lang="ts">
  import { SwipeToConfirm } from "@/components/ui/swipe-to-confirm";
</script>

<SwipeToConfirm label="Swipe to pay $24.00" onConfirm={() => pay(order)} />

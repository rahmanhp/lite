<script lang="ts">
  import { Queue } from "@/components/ui/queue";

  let items = $state.raw([{ id: "1", text: "Check it on a small phone too" }]);
</script>

<Queue bind:items onSendNow={send} onEdit={edit} />

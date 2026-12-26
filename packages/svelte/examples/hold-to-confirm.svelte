<script lang="ts">
  import { TrashStrokeIcon } from "@liteds/icons-svelte";
  import { HoldToConfirm } from "@/components/ui/hold-to-confirm";
</script>

<HoldToConfirm onConfirm={remove}>
  {#snippet icon()}
    <TrashStrokeIcon aria-hidden="true" />
  {/snippet}
  Hold to delete
</HoldToConfirm>

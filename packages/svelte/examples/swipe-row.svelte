<script lang="ts">
  import { ArchiveStrokeIcon, TrashStrokeIcon } from "@liteds/icons-svelte";
  import { SwipeRow } from "@/components/ui/swipe-row";
</script>

{#snippet archiveIcon()}
  <ArchiveStrokeIcon />
{/snippet}

{#snippet deleteIcon()}
  <TrashStrokeIcon />
{/snippet}

<SwipeRow
  trailing={[
    { label: "Archive", icon: archiveIcon, onSelect: archive },
    { label: "Delete", icon: deleteIcon, tone: "danger", onSelect: remove },
  ]}
>
  <MessageRow />
</SwipeRow>

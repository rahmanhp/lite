<script lang="ts">
  import { CameraStrokeIcon, NoteTextStrokeIcon } from "@liteds/icons-svelte";
  import { SpeedDial } from "@/components/ui/speed-dial";
</script>

{#snippet newNoteIcon()}
  <NoteTextStrokeIcon />
{/snippet}

{#snippet uploadIcon()}
  <CameraStrokeIcon />
{/snippet}

<SpeedDial
  aria-label="Create"
  class="fixed right-4 bottom-4"
  actions={[
    { label: "New note", icon: newNoteIcon, onSelect: createNote },
    { label: "Upload a photo", icon: uploadIcon, onSelect: upload },
  ]}
/>

<script lang="ts">
  import { untrack } from "svelte";
  import { Attachment, type AttachmentStatus } from "@/components/ui/attachment";
  import { chatDemo as c } from "@/content/chat-demo";

  let { file = "brief", status: initial = "ready" }: { file?: keyof typeof c.files; status?: AttachmentStatus } = $props();

  let status = $state(untrack(() => initial));
  let shown = $state(true);
</script>

{#if !!shown}
  <Attachment
    name={c.files[file].name}
    size={c.files[file].size}
    {status}
    progress={60}
    onRemove={() => (shown = false)}
    onRetry={() => (status = "uploading")}
  />
{/if}

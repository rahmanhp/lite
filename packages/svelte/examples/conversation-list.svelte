<script lang="ts">
  import { ConversationList } from "@/components/ui/conversation-list";
  import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
</script>

<ConversationList items={conversations} value={openId} onValueChange={open} onNew={startNew}>
  {#snippet menu(item)}
    <DropdownMenuItem onSelect={() => rename(item.id)}>Rename</DropdownMenuItem>
  {/snippet}
</ConversationList>

<script lang="ts">
  import { untrack } from "svelte";
  import { ConversationList } from "@/components/ui/conversation-list";
  import { DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
  import { chatDemo as c } from "@/content/chat-demo";

  let { empty = false }: { empty?: boolean } = $props();

  let items = $state.raw(untrack(() => (empty ? [] : [...c.list.items])));
  let open = $state<string>(c.list.items[0].id);
</script>

<ConversationList
  bind:value={open}
  {items}
  onNew={() => (open = "")}
  now={new Date(c.list.now)}
  class="rounded-xl border border-line text-left"
>
  {#snippet menu(item)}
    <DropdownMenuItem>
      {c.list.menu.rename}
    </DropdownMenuItem>
    <DropdownMenuItem>
      {c.list.menu.share}
    </DropdownMenuItem>
    <DropdownMenuSeparator />
    <DropdownMenuItem tone="danger" onSelect={() => (items = items.filter((other) => other.id !== item.id))}>
      {c.list.menu.delete}
    </DropdownMenuItem>
  {/snippet}
</ConversationList>

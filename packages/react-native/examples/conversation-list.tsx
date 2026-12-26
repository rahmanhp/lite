import { ConversationList } from "@/components/ui/conversation-list";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";

<ConversationList
  items={conversations}
  value={openId}
  onValueChange={open}
  onNew={startNew}
  menu={(item) => <DropdownMenuItem onSelect={() => rename(item.id)}>Rename</DropdownMenuItem>}
/>

import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from "@/components/ui/context-menu";
import { Text } from "@/components/ui/text";

<ContextMenu>
  <ContextMenuTrigger>
    <Text>Launch plan</Text>
  </ContextMenuTrigger>
  <ContextMenuContent>
    <ContextMenuItem onSelect={rename}>Rename</ContextMenuItem>
    <ContextMenuItem tone="danger" onSelect={remove}>
      Delete
    </ContextMenuItem>
  </ContextMenuContent>
</ContextMenu>

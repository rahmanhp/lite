import { DotsThreeHorizontalStrokeIcon } from "@liteds/icons-react-native";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";

<DropdownMenu>
  <DropdownMenuTrigger asChild>
    <IconButton aria-label="More actions">
      <DotsThreeHorizontalStrokeIcon />
    </IconButton>
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuItem onSelect={edit}>Edit</DropdownMenuItem>
    <DropdownMenuItem tone="danger" onSelect={remove}>
      Delete
    </DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>

import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { SplitButton } from "@/components/ui/split-button";

<SplitButton onPress={save} menu={<DropdownMenuItem onSelect={saveCopy}>Save as a copy</DropdownMenuItem>}>
  Save
</SplitButton>

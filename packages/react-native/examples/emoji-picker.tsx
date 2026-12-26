import { Button } from "@/components/ui/button";
import { EmojiPicker } from "@/components/ui/emoji-picker";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

<Popover>
  <PopoverTrigger asChild>
    <Button variant="secondary">Add an emoji</Button>
  </PopoverTrigger>
  <PopoverContent>
    <EmojiPicker onSelect={(emoji) => react(emoji)} />
  </PopoverContent>
</Popover>

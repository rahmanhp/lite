<script lang="ts">
  import { Button } from "@/components/ui/button";
  import { EmojiPicker } from "@/components/ui/emoji-picker";
  import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
</script>

<Popover>
  <PopoverTrigger>
    {#snippet child({ props })}
      <Button {...props} variant="secondary">Add an emoji</Button>
    {/snippet}
  </PopoverTrigger>
  <PopoverContent class="w-auto p-0">
    <EmojiPicker onSelect={(emoji) => react(emoji)} />
  </PopoverContent>
</Popover>
